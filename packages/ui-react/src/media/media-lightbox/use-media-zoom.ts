import { animate } from 'motion/react'
import { type RefObject, useCallback, useEffect, useRef, useState } from 'react'
import { PULL_SETTLE_SPRING, ZOOM_STEP_SPRING } from './motion'
import { AXIS_LOCK_THRESHOLD } from './track-physics'
import { createVelocityTracker } from './velocity'
import {
  clamp,
  COAST_MIN_VELOCITY,
  COAST_TIME_CONSTANT,
  elastic,
  elasticScale,
  panRange,
  scaleAbout,
  unelastic,
  unelasticScale,
  type Range,
  type Transform,
} from './zoom-physics'

const MIN_SCALE = 1
/** Used only when the media's natural size is unknown. */
const FALLBACK_MAX_SCALE = 4
/** Button and keyboard steps multiply rather than add, like every photos app. */
const ZOOM_STEP = 2
/** Content pixels an arrow key moves the media while zoomed. */
const KEYBOARD_PAN = 50
/** What a double-tap jumps to, and what a second one comes back from. */
const DOUBLE_TAP_SCALE = 2.5
/** Below this the media is treated as un-zoomed, so swiping and pulling resume. */
const ZOOM_EPSILON = 0.01
/** What one `deltaMode: line` wheel step is worth, for browsers that report lines. */
const WHEEL_LINE_PX = 16
/** A wheel event after this much quiet starts a new gesture, so the geometry is read again. */
const WHEEL_QUIET_MS = 160

const IDENTITY: Transform = { scale: 1, x: 0, y: 0 }

function baselineTransform(scale: number): Transform {
  return { scale, x: 0, y: 0 }
}

/** Where the element is laid out, before any transform on it or around it. */
function layoutPosition(element: HTMLElement): { x: number; y: number } {
  let x = 0
  let y = 0
  let node: Element | null = element
  while (node instanceof HTMLElement) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent
  }
  return { x, y }
}

interface MediaZoomOptions {
  enabled: boolean
  reducedMotion: boolean
  /** Resets the zoom whenever the gallery moves to another slide. */
  index: number
  zoomRef: RefObject<HTMLDivElement | null>
  trackRef: RefObject<HTMLDivElement | null>
  /** Fit to frame is 1; there is no point going below it. */
  minZoom?: number
  /** Omit to derive from naturalWidth, with 4 as a fallback. */
  maxZoom?: number
  /** Button and keyboard steps multiply rather than add, like every photos app. */
  zoomStep?: number
  doubleTapScale?: number
  keyboardPanDistance?: number
  wheelSensitivity?: number
  /** Plain wheel should not hijack page scroll unless a caller opts in. */
  scrollToZoom?: boolean
  onZoomChange?: (zoom: number) => void
}

export interface MediaZoomResult {
  isZoomed: boolean
  /** Steps in from fit, anchored on the centre. */
  zoomIn: () => void
  /** Steps back toward fit, anchored on the centre. */
  zoomOut: () => void
  /** `+` / `-` / `0` and, while zoomed, the arrow keys. Reports what it used. */
  handleKey: (key: string) => boolean
}

/**
 * Pinch on a trackpad or touch screen, double-tap, or ctrl + scroll to zoom at
 * the pointer; drag, or scroll with two fingers on a trackpad, to pan.
 *
 * Under the fingers the media moves as an object does: two fingers zoom and
 * carry it at once, a limit stretches instead of stopping dead, a flick coasts,
 * and letting go past a limit springs back. A press catches it mid-coast.
 * Reduced motion keeps the direct manipulation and lands every release at once.
 *
 * Zooming is exclusive with the gallery's own gestures: while the media is
 * larger than its frame, a drag pans it instead of turning the page, so the
 * track's horizontal scrolling and the pull-to-dismiss gesture stand down until
 * it is back to fit.
 */
export function useMediaZoom({
  enabled,
  reducedMotion,
  index,
  zoomRef,
  trackRef,
  minZoom,
  maxZoom,
  zoomStep,
  doubleTapScale,
  keyboardPanDistance,
  wheelSensitivity,
  scrollToZoom = false,
  onZoomChange,
}: MediaZoomOptions): MediaZoomResult {
  const [isZoomed, setIsZoomed] = useState(false)
  const transformRef = useRef<Transform>(IDENTITY)
  const reportedRef = useRef(IDENTITY.scale)
  const applyRef = useRef<(next: Transform, animated?: boolean) => void>(() => {})
  const keyRef = useRef<(key: string) => boolean>(() => false)
  const zoomInRef = useRef<() => void>(() => {})
  const zoomOutRef = useRef<() => void>(() => {})
  const zoomChangeRef = useRef(onZoomChange)
  zoomChangeRef.current = onZoomChange

  const handleKey = useCallback((key: string) => keyRef.current(key), [])
  const zoomIn = useCallback(() => {
    zoomInRef.current()
  }, [])
  const zoomOut = useCallback(() => {
    zoomOutRef.current()
  }, [])

  // `index` is a dependency because the zoom layer belongs to the active slide:
  // without it this effect keeps a closure over the element the gallery has
  // already scrolled past, and the zoom lands on media nobody is looking at.
  useEffect(() => {
    const zoom = zoomRef.current
    const track = trackRef.current
    if (!enabled || !zoom || !track) {
      // Paged from a zoomed photo onto an item that cannot zoom: nothing is
      // zoomed any more, and the control that zooms back out must say so.
      setIsZoomed(false)
      return
    }

    const resolvedMinZoom = minZoom ?? MIN_SCALE
    const resolvedZoomStep = zoomStep ?? ZOOM_STEP
    const resolvedDoubleTapScale = doubleTapScale ?? DOUBLE_TAP_SCALE
    const resolvedKeyboardPanDistance = keyboardPanDistance ?? KEYBOARD_PAN
    const resolvedWheelSensitivity = wheelSensitivity ?? 100
    const baseline = baselineTransform(resolvedMinZoom)
    const previousTransform = transformRef.current

    // A zoom belongs to the image it was made on.
    transformRef.current = baseline

    let frameW = 0
    let frameH = 0
    let naturalW = 0
    /** Untransformed centre in the viewport; pan is added on top. */
    let originX = 0
    let originY = 0
    /**
     * Starts as zoomed so the reset below always reaches the chrome. The last
     * transform cannot say: a settle moves it to fit before the chrome follows.
     */
    let zoomed = true
    let gestureRaf = 0
    let wheelMul = 1
    let wheelX = 0
    let wheelY = 0
    let wheelTime = Number.NEGATIVE_INFINITY
    /** The box the media may be panned across: the slide, clear of any chrome it is padded for. */
    let viewW = 0
    let viewH = 0
    let offCentreX = 0
    let offCentreY = 0
    /** Whatever is moving the media without a hand on it: a step, a settle or a coast. */
    let motion: { stop: () => void }[] = []
    let coasting = false
    /**
     * Where the fingers were when the current set of them took hold. `from` is
     * filled in by the first move, so a press that never moves leaves a running
     * zoom step alone.
     */
    let anchor: {
      centre: { x: number; y: number }
      from: { drawn: Transform; scale: number; x: number; y: number } | null
      spread: number
    } | null = null
    /** The last point between the fingers, which a settling scale holds in place. */
    let focus = { x: 0, y: 0 }
    /**
     * What is currently on screen, which during a step is behind what the
     * transform *is*. Interrupting a step picks up from here so the media does
     * not jump to the last target before starting for the new one.
     */
    let drawn: Transform = previousTransform
    /** The transform this element carries. A new slide's layer starts without one. */
    let painted: Transform = IDENTITY

    const draw = (next: Transform) => {
      const ceiling = maxScale()
      // A pinch stretched past a limit is still, to the caller, at the limit.
      const reported = clamp(next.scale, resolvedMinZoom, ceiling)
      if (reportedRef.current !== reported) {
        reportedRef.current = reported
        zoomChangeRef.current?.(reported)
      }
      const progress =
        ceiling > resolvedMinZoom ? (reported - resolvedMinZoom) / (ceiling - resolvedMinZoom) : 0
      drawn = next
      painted = next
      zoom.style.transform = `translate3d(${next.x}px, ${next.y}px, 0) scale(${next.scale})`
      zoom.style.setProperty('--a63-lightbox-zoom-progress', progress.toFixed(3))
    }

    const slide = zoom.closest<HTMLElement>('[data-slot="media-lightbox-slide"]') ?? track

    /**
     * Read again as each gesture starts, not once: the photo is fitted anew
     * when the chrome around it (a dock, a caption) has been measured.
     */
    const measure = () => {
      frameW = zoom.offsetWidth
      frameH = zoom.offsetHeight
      // The full photo, not the small stand-in beside it: the zoom ceiling is
      // the pixels that actually exist, and the stand-in has almost none.
      const img = zoom.querySelector<HTMLImageElement>('[data-slot="media-lightbox-image"]')
      if (img && img.naturalWidth > 0) {
        naturalW = img.naturalWidth
      }

      const rect = zoom.getBoundingClientRect()
      originX = rect.left + rect.width / 2 - painted.x
      originY = rect.top + rect.height / 2 - painted.y

      // The view comes from the layout, not from what is drawn: while the photo
      // is still flying open from its thumbnail it is drawn far from its place,
      // and limits measured from there would hold it there.
      const style = getComputedStyle(slide)
      const inset = (side: string) => Number.parseFloat(side) || 0
      const left = inset(style.paddingLeft)
      const top = inset(style.paddingTop)
      viewW = slide.offsetWidth - left - inset(style.paddingRight)
      viewH = slide.offsetHeight - top - inset(style.paddingBottom)
      const place = layoutPosition(zoom)
      const slidePlace = layoutPosition(slide)
      offCentreX = place.x - slidePlace.x + zoom.offsetWidth / 2 - (left + viewW / 2)
      offCentreY = place.y - slidePlace.y + zoom.offsetHeight / 2 - (top + viewH / 2)
    }
    measure()

    /**
     * Past the media's own resolution a zoom only magnifies compression, so the
     * ceiling is the pixels that actually exist.
     */
    const maxScale = () => {
      if (typeof maxZoom === 'number') {
        return maxZoom
      }
      if (naturalW > 0 && frameW > 0) {
        return Math.max(naturalW / frameW, resolvedMinZoom + 0.5)
      }
      return FALLBACK_MAX_SCALE
    }

    const rangeX = (scale: number): Range => panRange(frameW * scale, viewW, offCentreX)
    const rangeY = (scale: number): Range => panRange(frameH * scale, viewH, offCentreY)
    const scaleRange = (): Range => ({ max: maxScale(), min: resolvedMinZoom })

    /** The nearest place the media may rest. */
    const limit = (next: Transform): Transform => {
      const x = rangeX(next.scale)
      const y = rangeY(next.scale)
      return {
        scale: next.scale,
        x: clamp(next.x, x.min, x.max),
        y: clamp(next.y, y.min, y.max),
      }
    }

    const isZoomedScale = (scale: number) => scale > resolvedMinZoom + ZOOM_EPSILON

    const stopMotion = () => {
      for (const controls of motion) {
        controls.stop()
      }
      motion = []
      coasting = false
    }

    const paint = (next: Transform) => {
      transformRef.current = next
      draw(next)
    }

    const syncChrome = (zoomedNow: boolean) => {
      if (zoomedNow === zoomed) {
        return
      }
      zoomed = zoomedNow
      setIsZoomed(zoomedNow)
      zoom.style.cursor = zoomedNow ? 'grab' : ''
      zoom.style.willChange = zoomedNow ? 'transform' : ''
      track.style.overflowX = zoomedNow ? 'hidden' : ''
      track.style.touchAction = zoomedNow ? 'none' : ''
    }

    /**
     * Springs the drawn media to `target`.
     *
     * The target becomes the transform immediately; the spring only catches
     * the pixels up. Anything that reads the zoom (the next step, the pan
     * limits, whether the gallery may swipe again) then reads where the media
     * is going rather than an intermediate frame it is passing through.
     */
    const glide = (target: Transform, onArrive?: () => void) => {
      const from = drawn
      transformRef.current = target
      motion = [
        animate(0, 1, {
          ...ZOOM_STEP_SPRING,
          onComplete: () => {
            motion = []
            draw(target)
            onArrive?.()
          },
          onUpdate: progress => {
            draw({
              scale: from.scale + (target.scale - from.scale) * progress,
              x: from.x + (target.x - from.x) * progress,
              y: from.y + (target.y - from.y) * progress,
            })
          },
        }),
      ]
    }

    const apply = (next: Transform, animated = false) => {
      const bounded = limit({ ...next, scale: clamp(next.scale, resolvedMinZoom, maxScale()) })
      syncChrome(isZoomedScale(bounded.scale))
      // A live wheel is already frame-by-frame; only a discrete step has
      // anywhere to travel. Either way whatever was moving gives up its claim
      // on the transform, so a second press re-aims from where it currently is
      // rather than fighting for the same property.
      stopMotion()
      // Under a moving hand it lands at once, and the hand takes hold of it there.
      const held = anchor !== null && anchor.from !== null
      if (!animated || reducedMotion || held) {
        paint(bounded)
        if (anchor !== null) {
          anchor = { centre: focus, from: null, spread: spread() }
        }
        return
      }
      glide(bounded)
    }
    applyRef.current = apply
    apply(baseline)

    const visualCentre = () => {
      const current = transformRef.current
      return { x: originX + current.x, y: originY + current.y }
    }

    /** A viewport point, measured from the media's untransformed centre. */
    const local = (point: { x: number; y: number }) => ({
      x: point.x - originX,
      y: point.y - originY,
    })

    /** Scales around a screen point, keeping whatever is under it in place. */
    const scaleAt = (nextScale: number, clientX: number, clientY: number, animated = false) => {
      const current = transformRef.current
      // Clamped before the geometry, not after: aiming with a scale the media
      // cannot reach puts the wrong part of it under the pointer.
      const target = clamp(nextScale, resolvedMinZoom, maxScale())
      if (target === current.scale) {
        return
      }
      apply(scaleAbout(current, target, local({ x: clientX, y: clientY })), animated)
    }

    const flushGesture = () => {
      gestureRaf = 0
      if (wheelMul === 1) {
        return
      }
      const mul = wheelMul
      wheelMul = 1
      scaleAt(transformRef.current.scale * mul, wheelX, wheelY)
    }

    const scheduleGesture = () => {
      if (!gestureRaf) {
        gestureRaf = requestAnimationFrame(flushGesture)
      }
    }

    zoomInRef.current = () => {
      measure()
      const current = transformRef.current
      const c = visualCentre()
      scaleAt(current.scale * resolvedZoomStep, c.x, c.y, true)
    }
    zoomOutRef.current = () => {
      const current = transformRef.current
      if (!isZoomedScale(current.scale)) {
        return
      }
      measure()
      const c = visualCentre()
      scaleAt(current.scale / resolvedZoomStep, c.x, c.y, true)
    }

    const handleWheel = (event: WheelEvent) => {
      // A trackpad pinch arrives as ctrl + wheel. A plain wheel is not ours at
      // fit unless the caller opts into scroll-to-zoom; zoomed in, it pans.
      const zooms = event.ctrlKey || scrollToZoom
      if (!zooms && !isZoomedScale(transformRef.current.scale)) {
        return
      }
      if (!zooms && (event.target as HTMLElement | null)?.closest('[data-a63-no-drag]')) {
        return
      }
      event.preventDefault()
      if (event.timeStamp - wheelTime > WHEEL_QUIET_MS) {
        measure()
      }
      wheelTime = event.timeStamp
      if (!zooms) {
        if (motion.length > 0 && !coasting) {
          // A zoom step is still on its way; panning now would cut it short.
          return
        }
        const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? WHEEL_LINE_PX : 1
        const current = transformRef.current
        // The trackpad's own momentum carries this, and a wheel has no release
        // to spring back on, so the edges stop it.
        apply({
          scale: current.scale,
          x: current.x - event.deltaX * unit,
          y: current.y - event.deltaY * unit,
        })
        return
      }
      wheelMul *= Math.exp(-event.deltaY / resolvedWheelSensitivity)
      wheelX = event.clientX
      wheelY = event.clientY
      scheduleGesture()
    }

    const handleDoubleClick = (event: MouseEvent) => {
      event.preventDefault()
      if (isZoomedScale(transformRef.current.scale)) {
        apply(baseline, true)
        return
      }
      measure()
      scaleAt(resolvedDoubleTapScale, event.clientX, event.clientY, true)
    }

    const points = new Map<number, { x: number; y: number }>()
    /** What the fingers on the media are doing to it. */
    let gesture: 'pan' | 'pinch' | null = null
    /** The fingers moved or caught the media, so letting go has something to settle. */
    let handled = false
    const velocityX = createVelocityTracker()
    const velocityY = createVelocityTracker()

    const centreOf = () => {
      const all = [...points.values()]
      const sum = all.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 })
      return { x: sum.x / all.length, y: sum.y / all.length }
    }

    const spread = () => {
      const [a, b] = [...points.values()]
      if (!a || !b) {
        return 0
      }
      return Math.hypot(a.x - b.x, a.y - b.y)
    }

    /** Takes hold with the fingers now down. Called whenever one lands or lifts. */
    const takeHold = (time: number) => {
      focus = centreOf()
      anchor = { centre: focus, from: null, spread: spread() }
      velocityX.reset(focus.x, time)
      velocityY.reset(focus.y, time)
    }

    /** Lets a flicked photo run on, and springs each axis back from past its edge. */
    const coast = (vx: number, vy: number) => {
      const start = drawn
      const axis = (
        from: number,
        velocity: number,
        range: Range,
        write: (value: number) => Transform
      ) => {
        const onUpdate = (value: number) => {
          paint(write(value))
        }
        const rest = clamp(from, range.min, range.max)
        if (range.max > range.min && Math.abs(velocity) > COAST_MIN_VELOCITY) {
          // Inertia picks its own target. A second keyframe equal to the first
          // would make Motion skip the animation as having nowhere to go.
          motion.push(
            animate(from, [from], {
              bounceDamping: PULL_SETTLE_SPRING.damping,
              bounceStiffness: PULL_SETTLE_SPRING.stiffness,
              max: range.max,
              min: range.min,
              onUpdate,
              // This share of the speed is what makes the coast start at
              // exactly the speed the finger left at.
              power: COAST_TIME_CONSTANT / 1000,
              timeConstant: COAST_TIME_CONSTANT,
              type: 'inertia',
              velocity: velocity * 1000,
            })
          )
        } else if (rest !== from) {
          motion.push(animate(from, rest, { ...PULL_SETTLE_SPRING, onUpdate }))
        }
      }
      coasting = true
      axis(start.x, vx, rangeX(start.scale), x => ({ ...drawn, x }))
      axis(start.y, vy, rangeY(start.scale), y => ({ ...drawn, y }))
    }

    /** The fingers have let go: settle whatever they left past a limit, or coast. */
    const release = (vx = 0, vy = 0) => {
      anchor = null
      if (!handled) {
        syncChrome(isZoomedScale(transformRef.current.scale))
        return
      }
      handled = false
      stopMotion()
      const scale = clamp(drawn.scale, resolvedMinZoom, maxScale())
      const target = isZoomedScale(scale) ? limit(scaleAbout(drawn, scale, local(focus))) : baseline
      const staysZoomed = isZoomedScale(target.scale)
      if (reducedMotion) {
        paint(target)
        syncChrome(staysZoomed)
        return
      }
      const offPlace = target.x !== drawn.x || target.y !== drawn.y
      if (target.scale !== drawn.scale || (!staysZoomed && offPlace)) {
        // Back to fit, the frame clips again and the gallery takes its gestures
        // back only once the media has arrived.
        glide(target, () => {
          syncChrome(staysZoomed)
        })
        return
      }
      syncChrome(staysZoomed)
      if (staysZoomed) {
        coast(vx, vy)
      } else {
        paint(target)
      }
    }

    const handlePointerDown = (event: PointerEvent) => {
      const zoomedNow = isZoomedScale(transformRef.current.scale)
      // A mouse only ever pans, and only once there is something to pan. Below
      // that the track's own drag owns the pointer.
      if (event.pointerType === 'mouse' && !zoomedNow) {
        return
      }
      if ((event.target as HTMLElement | null)?.closest('[data-a63-no-drag]')) {
        return
      }
      measure()
      points.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (points.size >= 2) {
        gesture = 'pinch'
        // From the second finger on, the media leaves its frame and the
        // gallery's own gestures stand down, whichever way the pinch goes.
        syncChrome(true)
      } else if (zoomedNow) {
        gesture = 'pan'
      }
      if (gesture === null) {
        return
      }
      if (coasting) {
        stopMotion()
        handled = true
      }
      takeHold(event.timeStamp)
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (!points.has(event.pointerId)) {
        return
      }
      points.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (gesture === null || anchor === null) {
        return
      }

      if (anchor.from === null) {
        stopMotion()
        anchor.from = {
          drawn,
          scale: unelasticScale(drawn.scale, scaleRange()),
          x: unelastic(drawn.x, rangeX(drawn.scale), viewW),
          y: unelastic(drawn.y, rangeY(drawn.scale), viewH),
        }
      }
      handled = true
      const { centre, from } = anchor
      focus = centreOf()

      if (gesture === 'pinch') {
        const ratio = anchor.spread > 0 ? spread() / anchor.spread : 1
        // The photo stays glued to the fingers, past its edges too; letting go
        // is what puts it back inside them.
        paint(
          scaleAbout(
            from.drawn,
            elasticScale(from.scale * ratio, scaleRange()),
            local(centre),
            local(focus)
          )
        )
        return
      }

      velocityX.push(focus.x, event.timeStamp)
      velocityY.push(focus.y, event.timeStamp)
      const pan = (start: number, moved: number, range: Range, view: number) =>
        // An axis with nothing more to show does not wobble under a slanted drag.
        range.min === range.max && start === range.min ? start : elastic(start + moved, range, view)
      const { scale } = from.drawn
      paint({
        scale,
        x: pan(from.x, focus.x - centre.x, rangeX(scale), viewW),
        y: pan(from.y, focus.y - centre.y, rangeY(scale), viewH),
      })
    }

    const endPointer = (event: PointerEvent) => {
      const point = points.get(event.pointerId)
      if (!point) {
        return
      }
      points.delete(event.pointerId)
      if (gesture === null) {
        return
      }
      if (points.size > 0) {
        if (points.size === 1) {
          if (!isZoomedScale(transformRef.current.scale)) {
            // Pinched back to fit or past it: nothing is left for one finger to pan.
            gesture = null
            release()
            return
          }
          gesture = 'pan'
        }
        takeHold(event.timeStamp)
        return
      }
      const flicked =
        gesture === 'pan' &&
        event.type !== 'pointercancel' &&
        anchor !== null &&
        Math.hypot(point.x - anchor.centre.x, point.y - anchor.centre.y) >= AXIS_LOCK_THRESHOLD
      gesture = null
      if (!flicked) {
        release()
        return
      }
      // The trailing speed, so a drag that came to rest before it let go stays put.
      velocityX.push(point.x, event.timeStamp)
      velocityY.push(point.y, event.timeStamp)
      release(velocityX.velocity(), velocityY.velocity())
    }

    keyRef.current = (key: string) => {
      measure()
      const current = transformRef.current
      const zoomedNow = isZoomedScale(current.scale)
      const centre = visualCentre()

      // Unmodified keys only. `⌘+` / `Ctrl+` stay the browser's page zoom, which
      // WCAG 1.4.4 requires to keep working while a dialog is open.
      if (key === '+' || key === '=') {
        scaleAt(current.scale * resolvedZoomStep, centre.x, centre.y, true)
        return true
      }
      if (key === '-' || key === '_') {
        scaleAt(current.scale / resolvedZoomStep, centre.x, centre.y, true)
        return true
      }
      if (key === '0') {
        apply(baseline, true)
        return true
      }
      if (!zoomedNow) {
        return false
      }
      // While zoomed the arrows pan the media; the gallery keeps them at 1x.
      const pan: Record<string, [number, number]> = {
        ArrowDown: [0, -resolvedKeyboardPanDistance],
        ArrowLeft: [resolvedKeyboardPanDistance, 0],
        ArrowRight: [-resolvedKeyboardPanDistance, 0],
        ArrowUp: [0, resolvedKeyboardPanDistance],
      }
      const delta = pan[key]
      if (!delta) {
        return false
      }
      apply({ scale: current.scale, x: current.x + delta[0], y: current.y + delta[1] })
      return true
    }

    // A smaller viewport shrinks the media's own overflow, which would leave an
    // existing pan hanging outside its frame.
    const handleResize = () => {
      measure()
      apply(transformRef.current)
    }
    const handleImageLoad = () => {
      measure()
      apply(transformRef.current)
    }
    const img = zoom.querySelector<HTMLImageElement>('[data-slot="media-lightbox-image"]')
    img?.addEventListener('load', handleImageLoad)
    window.addEventListener('resize', handleResize)

    track.addEventListener('wheel', handleWheel, { passive: false })
    track.addEventListener('dblclick', handleDoubleClick)
    track.addEventListener('pointerdown', handlePointerDown, { passive: true })
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerup', endPointer, { passive: true })
    window.addEventListener('pointercancel', endPointer, { passive: true })

    return () => {
      applyRef.current = () => {}
      keyRef.current = () => false
      zoomInRef.current = () => {}
      zoomOutRef.current = () => {}
      if (gestureRaf) {
        cancelAnimationFrame(gestureRaf)
      }
      stopMotion()
      window.removeEventListener('resize', handleResize)
      img?.removeEventListener('load', handleImageLoad)
      track.removeEventListener('wheel', handleWheel)
      track.removeEventListener('dblclick', handleDoubleClick)
      track.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', endPointer)
      window.removeEventListener('pointercancel', endPointer)
      track.style.overflowX = ''
      track.style.touchAction = ''
      zoom.style.transform = ''
      zoom.style.cursor = ''
      zoom.style.transition = ''
      zoom.style.willChange = ''
      zoom.style.removeProperty('--a63-lightbox-zoom-progress')
    }
  }, [
    enabled,
    index,
    reducedMotion,
    minZoom,
    maxZoom,
    zoomStep,
    doubleTapScale,
    keyboardPanDistance,
    wheelSensitivity,
    scrollToZoom,
    trackRef,
    zoomRef,
  ])

  return { handleKey, isZoomed, zoomIn, zoomOut }
}
