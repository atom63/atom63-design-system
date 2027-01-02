'use client'

import {
  type CarouselDotShape,
  type CarouselDotTone,
  carouselContract,
} from '@atom63/ui-foundation'
import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import * as React from 'react'

import { cn } from '../../lib/cn'
import { CAROUSEL_MOTION } from '../../lib/component-motion/carousel.generated'
import { useUILabels } from '../../labels'

/*
 * Carousel — an embla-carousel-react-backed slider. Faithful port of prod
 * @atom63/ui carousel.tsx: same parts (Carousel/CarouselContent/CarouselItem/
 * CarouselPrevious/CarouselNext), the same `CarouselApi` type, the same context +
 * `useCarousel` hook, and the same props (opts/plugins/orientation/setApi +
 * cursorIndicator + ArrowLeft/ArrowRight keyboard nav + canScroll gating). Chrome
 * is restyled to a63 tokens via a63-Carousel-* classes (the nav buttons + cursor
 * overlay read the OVERLAY surface + --a63-overlay-shadow). See carousel.css.
 *
 * `cursorIndicator` faithfully ports prod's pointer-following motion overlay: a
 * round prev/next affordance that tracks the pointer inside the viewport, dims
 * when it can't navigate in that direction, and scrolls on click (using
 * lucide-react + motion, both already ui-react deps). The static nav arrows use
 * inline SVG. Cursor navigation uses click (not pointerdown) so Embla drag/swipe
 * is not interrupted at gesture start.
 */

export type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
export type CarouselOptions = UseCarouselParameters[0]
export type CarouselPlugin = UseCarouselParameters[1]

export type CarouselProps = {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  orientation?: 'horizontal' | 'vertical'
  setApi?: (api: CarouselApi) => void
  /** Show a pointer-following cursor indicator for prev/next on hover. */
  cursorIndicator?: boolean
}

export type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: ReturnType<typeof useEmblaCarousel>[1]
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
} & CarouselProps

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

export function useCarousel(): CarouselContextProps {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error('useCarousel must be used within a <Carousel />')
  }

  return context
}

/* Controls that use the left and right arrow keys themselves: to move the caret, a thumb, a
 * playhead or the selection. */
const ARROW_KEY_CONTROLS = [
  'input:not([type="button"], [type="checkbox"], [type="file"], [type="reset"], [type="submit"])',
  'textarea, select, audio, video, [contenteditable]:not([contenteditable="false"])',
  '[role="combobox"], [role="grid"], [role="listbox"], [role="menu"], [role="menubar"]',
  '[role="radiogroup"], [role="searchbox"], [role="separator"][tabindex], [role="slider"]',
  '[role="spinbutton"], [role="tablist"], [role="textbox"], [role="toolbar"], [role="tree"]',
].join(', ')

/** Whether an arrow key belongs to something inside the carousel, or to a popup opened from it. */
function isKeyTaken({ currentTarget, defaultPrevented, target }: React.KeyboardEvent): boolean {
  if (defaultPrevented) return true
  if (!(target instanceof Element) || !currentTarget.contains(target)) return true
  const control = target.closest(ARROW_KEY_CONTROLS)
  return control !== null && control !== currentTarget && currentTarget.contains(control)
}

/**
 * A paged row or column of slides, scrolled in place on the page.
 *
 * For a full-screen photo viewer use `MediaLightbox` from
 * `@atom63/ui-react/media`; do not put a Carousel inside a fixed overlay. That
 * overlay has no scroll lock and no `touch-action`, so a swipe on a phone
 * scrolls the page behind it and the slides drift vertically.
 */
export function Carousel({
  orientation = 'horizontal',
  opts,
  setApi,
  plugins,
  className,
  children,
  cursorIndicator = false,
  onKeyDown,
  ...props
}: React.ComponentProps<'div'> & CarouselProps): React.ReactElement {
  // Embla needs the content direction to scroll right-to-left lists the right way. Unless the
  // caller sets it, read it from the rendered carousel once it mounts.
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [readDirection, setReadDirection] = React.useState<'ltr' | 'rtl'>('ltr')
  const direction = opts?.direction ?? readDirection
  React.useEffect(() => {
    if (opts?.direction || !containerRef.current) return
    setReadDirection(getComputedStyle(containerRef.current).direction === 'rtl' ? 'rtl' : 'ltr')
  }, [opts?.direction])
  const mirrored = direction === 'rtl' && orientation === 'horizontal'

  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      axis: orientation === 'horizontal' ? 'x' : 'y',
      direction,
    },
    plugins
  )
  const [canScrollPrev, setCanScrollPrev] = React.useState(false)
  const [canScrollNext, setCanScrollNext] = React.useState(false)

  // Cursor indicator state
  const pointerOriginRef = React.useRef<{ x: number; y: number } | null>(null)
  const pointerMovedRef = React.useRef(false)
  const [cursorActive, setCursorActive] = React.useState(false)
  const [cursorPos, setCursorPos] = React.useState({ x: 0, y: 0 })
  const [cursorSide, setCursorSide] = React.useState<'prev' | 'next'>('next')
  const reducedMotion = Boolean(useReducedMotion())

  const onSelect = React.useCallback((api: CarouselApi) => {
    if (!api) return
    setCanScrollPrev(api.canScrollPrev())
    setCanScrollNext(api.canScrollNext())
  }, [])

  const scrollPrev = React.useCallback(() => {
    api?.scrollPrev()
  }, [api])

  const scrollNext = React.useCallback(() => {
    api?.scrollNext()
  }, [api])

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event)
      if (isKeyTaken(event)) return
      // In a right-to-left carousel the previous slide is to the right.
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        if (mirrored) scrollNext()
        else scrollPrev()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        if (mirrored) scrollPrev()
        else scrollNext()
      }
    },
    [mirrored, onKeyDown, scrollPrev, scrollNext]
  )

  React.useEffect(() => {
    if (!(api && setApi)) return
    setApi(api)
  }, [api, setApi])

  React.useEffect(() => {
    if (!api) return
    onSelect(api)
    api.on('reInit', onSelect)
    api.on('select', onSelect)

    return () => {
      api.off('reInit', onSelect)
      api.off('select', onSelect)
    }
  }, [api, onSelect])

  // Cursor indicator handlers
  const handlePointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!(cursorIndicator && containerRef.current)) return
      const rect = containerRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const centerX = rect.width / 2
      setCursorPos({ x, y })
      setCursorSide(x < centerX !== mirrored ? 'prev' : 'next')
      setCursorActive(true)

      const origin = pointerOriginRef.current
      if (origin) {
        const dx = e.clientX - origin.x
        const dy = e.clientY - origin.y
        if (dx * dx + dy * dy > 36) {
          pointerMovedRef.current = true
        }
      }
    },
    [cursorIndicator, mirrored]
  )

  const handlePointerDown = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!cursorIndicator) return
      pointerOriginRef.current = { x: e.clientX, y: e.clientY }
      pointerMovedRef.current = false
    },
    [cursorIndicator]
  )

  const handlePointerLeave = React.useCallback(() => {
    if (!cursorIndicator) return
    setCursorActive(false)
    pointerOriginRef.current = null
  }, [cursorIndicator])

  const handleCursorClick = React.useCallback(() => {
    if (!cursorIndicator) return
    // Ignore click synthesized after a drag/swipe — Embla owns that gesture.
    if (pointerMovedRef.current) {
      pointerMovedRef.current = false
      pointerOriginRef.current = null
      return
    }
    pointerOriginRef.current = null
    if (cursorSide === 'prev' && canScrollPrev) {
      scrollPrev()
    } else if (cursorSide === 'next' && canScrollNext) {
      scrollNext()
    }
  }, [cursorIndicator, cursorSide, canScrollPrev, canScrollNext, scrollPrev, scrollNext])

  // Determine if cursor can navigate in the current direction
  const canNavigate = cursorSide === 'prev' ? canScrollPrev : canScrollNext

  return (
    <CarouselContext.Provider
      value={{
        carouselRef,
        api,
        opts,
        orientation: orientation || (opts?.axis === 'y' ? 'vertical' : 'horizontal'),
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext,
      }}
    >
      <div
        aria-roledescription="carousel"
        className={cn(
          'a63-Carousel',
          cursorIndicator && 'a63-Carousel--cursor-indicator',
          cursorIndicator && cursorActive && 'a63-Carousel--cursor-hidden',
          className
        )}
        data-orientation={orientation}
        data-slot="carousel"
        onClick={cursorIndicator ? handleCursorClick : undefined}
        onKeyDown={handleKeyDown}
        onPointerDown={cursorIndicator ? handlePointerDown : undefined}
        onPointerLeave={cursorIndicator ? handlePointerLeave : undefined}
        onPointerMove={cursorIndicator ? handlePointerMove : undefined}
        ref={containerRef}
        role="region"
        {...props}
      >
        {children}

        {/* Cursor indicator overlay */}
        <AnimatePresence>
          {cursorIndicator && cursorActive && (
            <motion.div
              animate={{ scale: 1, opacity: canNavigate ? 1 : 0.5 }}
              className="a63-Carousel-cursor"
              data-disabled={canNavigate ? undefined : ''}
              data-side={cursorSide}
              data-slot="carousel-cursor"
              exit={{ scale: 0, opacity: 0 }}
              initial={{ scale: 0, opacity: 0 }}
              style={{
                left: cursorPos.x - 20,
                top: cursorPos.y - 20,
              }}
              transition={reducedMotion ? { duration: 0 } : CAROUSEL_MOTION.cursorSpring}
            >
              {(cursorSide === 'prev') !== mirrored ? (
                <ArrowLeft aria-hidden className="a63-Carousel-cursor-icon" />
              ) : (
                <ArrowRight aria-hidden className="a63-Carousel-cursor-icon" />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </CarouselContext.Provider>
  )
}

export function CarouselContent({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  const { carouselRef, orientation } = useCarousel()

  return (
    <div className="a63-Carousel-viewport" data-slot="carousel-content" ref={carouselRef}>
      <div
        className={cn('a63-Carousel-track', className)}
        data-orientation={orientation}
        {...props}
      />
    </div>
  )
}

export function CarouselItem({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  const { orientation } = useCarousel()

  return (
    <div
      aria-roledescription="slide"
      className={cn('a63-Carousel-item', className)}
      data-orientation={orientation}
      data-slot="carousel-item"
      role="group"
      {...props}
    />
  )
}

function ArrowLeftIcon() {
  return (
    <svg aria-hidden fill="none" height="20" viewBox="0 0 24 24" width="20">
      <path
        d="M15 6 9 12l6 6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
      />
    </svg>
  )
}

function ArrowRightIcon() {
  return (
    <svg aria-hidden fill="none" height="20" viewBox="0 0 24 24" width="20">
      <path
        d="m9 6 6 6-6 6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
      />
    </svg>
  )
}

export type CarouselPreviousProps = React.ComponentProps<'button'> & {
  /** Replaces the arrow (a chevron by default). */
  icon?: React.ReactNode
}

export function CarouselPrevious({
  className,
  icon,
  ...props
}: CarouselPreviousProps): React.ReactElement {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel()
  const labels = useUILabels()

  return (
    <button
      className={cn('a63-Carousel-nav', className)}
      data-direction="prev"
      data-orientation={orientation}
      data-slot="carousel-previous"
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      type="button"
      {...props}
    >
      {icon ?? <ArrowLeftIcon />}
      <span className="a63-Carousel-sr-only">{labels.previousSlide}</span>
    </button>
  )
}

export type CarouselNextProps = React.ComponentProps<'button'> & {
  /** Replaces the arrow (a chevron by default). */
  icon?: React.ReactNode
}

export function CarouselNext({ className, icon, ...props }: CarouselNextProps): React.ReactElement {
  const { orientation, scrollNext, canScrollNext } = useCarousel()
  const labels = useUILabels()

  return (
    <button
      className={cn('a63-Carousel-nav', className)}
      data-direction="next"
      data-orientation={orientation}
      data-slot="carousel-next"
      disabled={!canScrollNext}
      onClick={scrollNext}
      type="button"
      {...props}
    >
      {icon ?? <ArrowRightIcon />}
      <span className="a63-Carousel-sr-only">{labels.nextSlide}</span>
    </button>
  )
}

export type CarouselDotsProps = React.ComponentProps<'div'> & {
  /** The name of each dot; "Slide 2 of 5" by default. */
  getLabel?: (index: number, count: number) => string
  /** `dot` (default): every page a round dot, the current one marked by colour. `pill`: the current dot stretches into a pill. */
  shape?: CarouselDotShape
  /** `neutral` (default) marks the current dot in the primary text colour, `accent` in the primary action colour; `on-media` draws white dots over photos or video. */
  tone?: CarouselDotTone
}

/* One button per snap point. The current one carries aria-current, and a
   click scrolls there; the group itself is named "Slides". */
export function CarouselDots({
  className,
  getLabel,
  shape = carouselContract.defaultDotShape,
  tone = carouselContract.defaultDotTone,
  ...props
}: CarouselDotsProps): React.ReactElement {
  const labels = useUILabels()
  const labelFor = getLabel ?? labels.slideOf
  const { api, orientation } = useCarousel()
  const [snaps, setSnaps] = React.useState<number[]>([])
  const [selected, setSelected] = React.useState(0)

  React.useEffect(() => {
    if (!api) return
    const update = () => {
      setSnaps(api.scrollSnapList())
      setSelected(api.selectedScrollSnap())
    }
    update()
    api.on('select', update)
    api.on('reInit', update)
    return () => {
      api.off('select', update)
      api.off('reInit', update)
    }
  }, [api])

  return (
    <div
      aria-label={labels.slides}
      className={cn('a63-Carousel-dots', className)}
      data-orientation={orientation}
      data-shape={shape}
      data-slot="carousel-dots"
      data-tone={tone}
      role="group"
      {...props}
    >
      {snaps.map((_, index) => (
        <button
          aria-current={index === selected ? 'true' : undefined}
          aria-label={labelFor(index, snaps.length)}
          className="a63-Carousel-dot"
          data-slot="carousel-dot"
          // Snap points are positions, so their index is the stable key.
          key={index}
          onClick={() => api?.scrollTo(index)}
          type="button"
        />
      ))}
    </div>
  )
}
