'use client'

import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react'
import { motion } from 'motion/react'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, FocusEvent, PointerEvent, ReactElement, RefObject } from 'react'
import { cn } from '../../lib/cn'
import { CHROME_EXIT_OFFSET, CHROME_IN, CHROME_OUT } from './motion'
import { Lightbox, useLightboxConfig, useLightboxRefs, useLightboxState } from './parts'
import { isZoomable, MediaErrorReporterContext } from './slide-media'
import { isRevealingPointer, useChromeAutoHide, type ChromeAutoHide } from './use-chrome-auto-hide'
import { SM_BREAKPOINT_PX, useMinWidth } from './use-min-width'
import { useTouchTap } from './use-touch-tap'
import type { MediaLightboxProps } from './types'

/**
 * Whether a chrome control's `focus` came from elsewhere *inside* the
 * lightbox — a `Tab` move between chrome controls — rather than from
 * outside it. `LightboxContent` auto-focuses `Close` on every open
 * regardless of input modality, and that focus's `relatedTarget` is always
 * something outside the lightbox (whatever the host page had focused, or
 * nothing). A later `Tab` between chrome controls always reports a
 * `relatedTarget` that is itself inside the lightbox. See
 * `useChromeAutoHide`'s own doc comment for why this — not
 * `:focus-visible` — is what gates `holdFocus`.
 */
function isInternalFocusMove(event: FocusEvent, rootRef: RefObject<HTMLElement | null>): boolean {
  const related = event.relatedTarget
  return related instanceof Node && Boolean(rootRef.current?.contains(related))
}

/**
 * The combined opacity every piece of chrome carries: the pull-to-dismiss
 * fade (`--a63-media-lightbox-pull`, written imperatively by
 * `usePullToDismiss`) and the auto-hide fade multiply rather than one
 * replacing the other, so a chrome already faded down by an in-progress pull
 * does not jump back to full strength the moment the idle timer also wants
 * it gone.
 */
function chromeOpacityStyle(chrome: ChromeAutoHide): CSSProperties {
  return { '--a63-media-lightbox-chrome-hidden': chrome.visible ? '0' : '1' } as CSSProperties
}

/**
 * The preset-private button looks every floating control shares; the recipe
 * (packages/design/components/media-lightbox) draws them. Each control is a
 * headless `Lightbox.*` part (mechanism and accessibility only, no colour, no
 * layout), so the look is a class, not a component: `button` floats on the
 * photo *or* the backdrop margin around it (a non-full-bleed photo leaves that
 * margin exposed), so it carries its own opaque-enough on-media backplate
 * rather than tinting whatever is behind it. `capsule-button` sits inside the
 * zoom capsule, whose wrapper draws the one surface the pair shares.
 */
const BUTTON_CLASS_NAME =
  'a63-media-lightbox-on-media a63-MediaLightbox-button flex items-center justify-center'
const CAPSULE_BUTTON_CLASS_NAME =
  'a63-MediaLightbox-capsule-button flex items-center justify-center'
const ICON_CLASS_NAME = 'a63-MediaLightbox-icon'

/**
 * The side chevrons. Below `md` they sit on the picture rather than beside it,
 * so the one with nowhere to go steps out of the way instead of resting there
 * dimmed; from `md` up it stays, dimmed, as the gallery's edge (native CSS).
 */
const CHEVRON_CLASS_NAME = `${BUTTON_CLASS_NAME} a63-MediaLightbox-chevron`

/**
 * Close, top right, and — while there is more than one item — the side
 * chevrons. Three layers, each owning
 * one opacity: Motion writes its open/close enter/exit fade to
 * `style.opacity`, which beats any class, so the pull-to-dismiss and
 * auto-hide fades (the outer layer's own combined opacity) have to live on a
 * separate element or they never land at all.
 */
function PresetFloatingChrome({
  chrome,
  failed,
  toolbar,
}: {
  chrome: ChromeAutoHide
  /** The item on screen failed to load: there is no picture to zoom. */
  failed: boolean
  toolbar: MediaLightboxProps['toolbar']
}): ReactElement {
  const { items, transition } = useLightboxConfig()
  const { index, itemCount } = useLightboxState()
  const { rootRef } = useLightboxRefs()
  const item = items[index]
  const toolbarContent = item && toolbar ? toolbar(item, index) : null
  const viewTransition = transition === 'view-transition'
  // Hidden chrome stays in the tab order — a keyboard user reveals it with
  // the same `keydown` this component's own controls would receive — so only
  // pointer hit-testing is switched off, never focusability.
  const pointerEventsClassName = chrome.visible ? 'pointer-events-auto' : 'pointer-events-none'

  return (
    <div
      className="a63-MediaLightbox-chrome pointer-events-none absolute inset-0"
      style={chromeOpacityStyle(chrome)}
    >
      <motion.div
        animate={viewTransition ? undefined : { opacity: 1 }}
        className="a63-MediaLightbox-chrome-safe pointer-events-none absolute inset-0"
        exit={viewTransition ? undefined : { opacity: 0, transition: CHROME_OUT }}
        initial={viewTransition ? undefined : { opacity: 0 }}
        onBlur={chrome.releaseFocus}
        onFocus={event => {
          if (isInternalFocusMove(event, rootRef)) {
            chrome.holdFocus()
          }
        }}
        transition={CHROME_IN}
      >
        {/*
          One cluster, top right. Everything that acts on the photo lives
          here rather than being split between a corner and a bottom bar —
          two separated control groups make the viewer look twice to find
          anything. Zoom's pair shares a capsule, since they are one control
          with two directions.
        */}
        <div
          className={cn(
            'a63-MediaLightbox-controls absolute flex items-center',
            pointerEventsClassName
          )}
          data-slot="media-lightbox-controls"
        >
          {/*
            The caller's controls lead the cluster, so the built-in ones keep
            their places from item to item. `data-a63-no-drag` keeps a press
            here out of every gesture, whatever element the caller renders.
          */}
          {toolbarContent != null ? (
            <div
              className="a63-MediaLightbox-toolbar flex items-center"
              data-a63-no-drag=""
              data-slot="media-lightbox-toolbar"
            >
              {toolbarContent}
            </div>
          ) : null}
          <Lightbox.AppearanceToggle className={BUTTON_CLASS_NAME} />
          <Lightbox.Destination className={BUTTON_CLASS_NAME} />
          {/*
            Zoom's pair shares one capsule — see the divider below. Left out
            for an item that cannot zoom (a `render` page, by default), where
            it would only cover the top of the content.
          */}
          {isZoomable(item) && !failed ? (
            <div className="a63-media-lightbox-on-media a63-MediaLightbox-capsule flex items-center overflow-hidden">
              <Lightbox.ZoomOut className={CAPSULE_BUTTON_CLASS_NAME}>
                <ZoomOut aria-hidden className={ICON_CLASS_NAME} />
              </Lightbox.ZoomOut>
              {/* Hairline, not a gap: the two are one control. */}
              <span aria-hidden className="a63-MediaLightbox-divider shrink-0" />
              <Lightbox.ZoomIn className={CAPSULE_BUTTON_CLASS_NAME}>
                <ZoomIn aria-hidden className={ICON_CLASS_NAME} />
              </Lightbox.ZoomIn>
            </div>
          ) : null}
          <Lightbox.Close className={BUTTON_CLASS_NAME}>
            <X aria-hidden className={ICON_CLASS_NAME} />
          </Lightbox.Close>
        </div>
        {/*
          Side chevrons. Swipe, the strip, and the arrow keys all turn the
          page already, but none of them says so: a viewer arriving at a
          photograph has nothing telling them there is a next one, and a swipe
          is a guess until it works. The chevrons are the only affordance that
          is visible before you try it.

          On every width (#544). Below `md` there is no side gutter, so they
          sit on the picture, closer to the edge; their glass backplate holds
          contrast on any photo, and they fade with the rest of the chrome, so
          a tap clears them off the picture. A single item has nowhere to go
          and shows none.
        */}
        {itemCount > 1 ? (
          <>
            <div
              className={cn(
                'a63-MediaLightbox-chevron-anchor absolute top-1/2 -translate-y-1/2',
                pointerEventsClassName
              )}
              data-side="start"
              data-slot="media-lightbox-previous-anchor"
            >
              <Lightbox.Previous className={CHEVRON_CLASS_NAME}>
                <ChevronLeft aria-hidden className={ICON_CLASS_NAME} />
              </Lightbox.Previous>
            </div>
            <div
              className={cn(
                'a63-MediaLightbox-chevron-anchor absolute top-1/2 -translate-y-1/2',
                pointerEventsClassName
              )}
              data-side="end"
              data-slot="media-lightbox-next-anchor"
            >
              <Lightbox.Next className={CHEVRON_CLASS_NAME}>
                <ChevronRight aria-hidden className={ICON_CLASS_NAME} />
              </Lightbox.Next>
            </div>
          </>
        ) : null}
      </motion.div>
    </div>
  )
}

/**
 * The bottom dock: caption, counter, thumbnails, zoom, appearance, and
 * destination controls in one overlay rather than a permanent flex-flow
 * band. Bottom-anchored and out of the layout flow — the photo underneath is
 * free to fill the whole stage, and the dock floats over its lower edge only
 * while the chrome is up. With caller `actions` the photo is padded clear of it
 * instead (`CLEAR_SLIDE_CLASS_NAME`) and the dock stays up.
 */
function Dock({
  actions,
  chrome,
  thumbnails,
}: {
  actions: MediaLightboxProps['actions']
  chrome: ChromeAutoHide
  thumbnails: boolean
}): ReactElement {
  const { items, reducedMotion, transition } = useLightboxConfig()
  const { index, itemCount } = useLightboxState()
  const { rootRef } = useLightboxRefs()
  const item = items[index]
  const viewTransition = transition === 'view-transition'
  // Below `sm` the strip stacks above a 44px control row and costs real
  // photo area; at `sm` and up it sits beside that row for free. Gated here
  // — not in CSS — so `Lightbox.Thumbnails` never mounts at all below `sm`,
  // and `Slide` falls back to its standalone `role="group"` instead of a
  // `tabpanel` naming tabs that were never rendered.
  const isAboveSm = useMinWidth(SM_BREAKPOINT_PX)
  const showThumbnails = thumbnails && itemCount > 1 && isAboveSm
  const pointerEventsClassName = chrome.visible ? 'pointer-events-auto' : 'pointer-events-none'
  const actionsContent = item && actions ? actions(item, index) : null

  return (
    <div
      className={cn(
        'a63-MediaLightbox-chrome a63-MediaLightbox-dock-layer absolute inset-x-0 bottom-0',
        pointerEventsClassName
      )}
      onBlur={chrome.releaseFocus}
      onFocus={event => {
        if (isInternalFocusMove(event, rootRef)) {
          chrome.holdFocus()
        }
      }}
      onPointerDown={chrome.holdDrag}
      onPointerEnter={chrome.holdHover}
      onPointerLeave={chrome.releaseHover}
      style={chromeOpacityStyle(chrome)}
    >
      <motion.div
        animate={viewTransition ? undefined : { opacity: 1, y: 0 }}
        exit={
          viewTransition
            ? undefined
            : {
                opacity: 0,
                transition: CHROME_OUT,
                y: reducedMotion ? 0 : CHROME_EXIT_OFFSET,
              }
        }
        initial={
          viewTransition ? undefined : { opacity: 0, y: reducedMotion ? 0 : CHROME_EXIT_OFFSET }
        }
        transition={CHROME_IN}
      >
        {/*
          No surface of its own. A framed photo and a bar underneath read as
          two containers competing for the eye; the photo is the subject, so
          it is the only thing with an edge. Caption and strip sit directly
          on the backdrop, centred under the picture. Below `sm` that backdrop
          is the black media stage whatever the theme, so the text takes the
          on-media foreground there.
        */}
        <div
          className="a63-MediaLightbox-dock flex w-full flex-col items-center"
          data-actions={actions ? '' : undefined}
          data-slot="media-lightbox-dock"
        >
          <div className="a63-MediaLightbox-dock-inner flex w-full flex-col items-center">
            {/*
            `dir="auto"` on the counter only. "3 of 7" is a run of digits
            either side of a word, which a right-to-left paragraph reorders
            into "of 7 3"; taking the direction from the text itself keeps an
            English counter readable inside an RTL gallery and lets a
            translated one read right to left. The caption is left alone: it
            is one run of prose, so it never reorders, and `auto` would drag
            its alignment away from the paragraph it belongs to.
          */}
            <div className="a63-MediaLightbox-caption-row flex max-w-full items-baseline justify-center">
              {item?.caption ? (
                <Lightbox.Caption className="a63-MediaLightbox-caption min-w-0 truncate text-center" />
              ) : null}
              {/*
                The strip already shows position, and `Lightbox.Status`
                already announces it — so where there is a strip the counter
                is redundant twice over and simply does not render. Below
                `sm` there is no strip, and it becomes the only visible
                answer to "where am I"; `aria-hidden` because Status is
                still the one announcing.
              */}
              {itemCount > 1 && !showThumbnails ? (
                <Lightbox.Counter
                  aria-hidden
                  // On the same glass as the chevrons. The dock floats over
                  // the picture's lower edge, so bare text read on the black
                  // stage and vanished on a white photo or a white `render`
                  // page (#544); the backplate holds contrast on all three.
                  className="a63-media-lightbox-on-media a63-MediaLightbox-counter shrink-0"
                />
              ) : null}
            </div>

            {/*
              The caller's actions sit between the caption they act on and
              the strip, in reach of a thumb. A row that is too wide for a
              phone scrolls sideways rather than wrapping onto the photo.
            */}
            {actionsContent != null ? (
              <div
                className="a63-MediaLightbox-actions flex max-w-full items-center justify-start overflow-x-auto sm:justify-center"
                data-a63-no-drag=""
                data-slot="media-lightbox-actions"
              >
                {actionsContent}
              </div>
            ) : null}

            {showThumbnails ? (
              /*
                The strip scrolls, so it clips whatever its thumbs draw outside
                their box. The padding (cancelled by the negative margin, so the
                layout keeps its place) leaves room for the active ring and the
                focus outline on every side, the strip's ends included.
              */
              <Lightbox.Thumbnails className="a63-MediaLightbox-strip min-w-0 justify-start sm:justify-center">
                {thumbnail => (
                  <Lightbox.Thumbnail
                    // Opacity and the ring alone mark the active thumb (the recipe). The
                    // thumbs used to scale between states as well, which put a size change
                    // next to the photo's own dissolve and read as the picture being zoomed
                    // rather than crossfaded.
                    className="a63-MediaLightbox-thumb relative shrink-0 snap-center overflow-hidden"
                    key={thumbnail.item.id}
                  />
                )}
              </Lightbox.Thumbnails>
            ) : null}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

/**
 * A full-bleed, invisible hit area behind the media so clicking the empty
 * space around the photo — not just the backdrop's own margins — dismisses
 * the lightbox too. `aria-hidden` and untabbable: it duplicates `Close`'s
 * action rather than adding a second stop to the accessibility tree.
 *
 * Mouse only. On a phone a wide photo leaves most of the screen empty above
 * and below it, and a tap there meant to hide the controls, or one that just
 * missed the photo, closed the viewer. A tap from a finger or a pen toggles
 * the chrome instead (`ChromeTapToggle`); dismissal on touch is the pull or
 * the Close button.
 */
function SlideCloseArea({ touchRef }: { touchRef: RefObject<boolean> }): ReactElement {
  const { labels } = useLightboxConfig()
  const { close } = useLightboxState()

  return (
    <button
      aria-hidden
      aria-label={labels.close}
      className="a63-MediaLightbox-close-area absolute inset-0 cursor-default outline-none"
      onClick={() => {
        if (!touchRef.current) {
          close()
        }
      }}
      tabIndex={-1}
      type="button"
    />
  )
}

/**
 * On touch, a single tap anywhere on the photo or around it shows or hides the
 * chrome, the way a native photo viewer does. A double-tap still zooms and
 * does not also toggle: each tap waits out the double-tap window first.
 */
function ChromeTapToggle({
  chrome,
  onPress,
}: {
  chrome: ChromeAutoHide
  onPress: (touch: boolean) => void
}): null {
  const { rootRef } = useLightboxRefs()
  useTouchTap({ onPress, onTap: chrome.toggle, rootRef })
  return null
}

/** Room between the top controls and content kept clear of them. */
const CHROME_CLEARANCE_PX = 12

const INSET_TOP = '--a63-media-lightbox-inset-top'
const INSET_BOTTOM = '--a63-media-lightbox-inset-bottom'

/**
 * Publishes how far the chrome reaches in from the top and bottom edges as
 * `--a63-media-lightbox-inset-top` and `-bottom` on the dialog, safe areas
 * included, so a slide can stay clear of it. Measured from layout
 * (`offsetTop`/`offsetHeight`), which the chrome's fade and slide transforms
 * do not move, and kept current as the dock grows (a caption, an actions row)
 * or the viewport changes. Hiding the chrome changes nothing here, so a slide
 * kept clear of it never moves when it hides or shows.
 *
 * The slide on screen keeps its own copy. The dock changes height with the
 * item (one has a caption, the next has none), and without the copy the slide
 * on its way out would resize in the middle of the turn.
 *
 * Measured in a layout effect, before the slides': the opening morph reads the
 * box it flies to in its own layout effect, so the insets have to be in place
 * by then. Hence the marker element, rendered ahead of the viewport: a
 * child's layout effect runs before the dialog's ref is attached, and the
 * marker's own ref is the way up to it.
 */
function ChromeInsets({ itemId }: { itemId: string | undefined }): ReactElement {
  const markerRef = useRef<HTMLSpanElement>(null)
  const { index } = useLightboxState()

  useLayoutEffect(() => {
    const root = markerRef.current?.closest<HTMLElement>('[data-slot="media-lightbox"]')
    const controls = root?.querySelector<HTMLElement>('[data-slot="media-lightbox-controls"]')
    const dock = root?.querySelector<HTMLElement>('[data-slot="media-lightbox-dock"]')
    const slides = root?.querySelectorAll<HTMLElement>('[data-slot="media-lightbox-slide"]')
    const slide = slides?.[index]
    if (!root || !controls || !dock) {
      return
    }
    let width = root.offsetWidth
    let height = root.offsetHeight
    const measure = () => {
      if (root.offsetWidth !== width || root.offsetHeight !== height) {
        // A resized or rotated screen lays every dock out again: the copies
        // the other slides kept were measured on the old one.
        width = root.offsetWidth
        height = root.offsetHeight
        for (const other of slides ?? []) {
          other.style.removeProperty(INSET_TOP)
          other.style.removeProperty(INSET_BOTTOM)
        }
      }
      // The controls sit in a layer that is itself inset by the safe area.
      const layer = controls.offsetParent
      const layerTop = layer instanceof HTMLElement && layer !== root ? layer.offsetTop : 0
      const top = layerTop + controls.offsetTop + controls.offsetHeight + CHROME_CLEARANCE_PX
      for (const element of slide ? [root, slide] : [root]) {
        element.style.setProperty(INSET_TOP, `${Math.round(top)}px`)
        element.style.setProperty(INSET_BOTTOM, `${Math.round(dock.offsetHeight)}px`)
      }
    }
    measure()
    if (typeof ResizeObserver === 'undefined') {
      return
    }
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    observer.observe(controls)
    observer.observe(dock)
    return () => {
      observer.disconnect()
    }
    // Removing the item on screen shows another slide at the same index.
  }, [index, itemId])

  return <span hidden ref={markerRef} />
}

/**
 * A `render` page is kept clear of the chrome's measured insets (native CSS),
 * which stays up over it. The slide is the size container, so content
 * sized `100cqw` by `100cqh` fills exactly the clear area.
 */
const RENDER_SLIDE_CLASS_NAME = 'a63-MediaLightbox-render-slide'

/**
 * In a viewer with caller `actions`, a picture or a video is kept clear the
 * same way: it is looked at while deciding, so it is never under the buttons.
 */
const CLEAR_SLIDE_CLASS_NAME = 'a63-MediaLightbox-clear-slide'

/** Reveals the chrome for a mouse; on touch it answers to taps alone. */
function revealFor(chrome: ChromeAutoHide) {
  return (event: PointerEvent<HTMLElement>) => {
    if (isRevealingPointer(event)) {
      chrome.reveal()
    }
  }
}

/**
 * Enlarges media in place: pass the clicked element as `origin` and the media
 * grows out of it instead of appearing somewhere else.
 *
 * Controlled by design — the caller owns `open`, `index`, `origin`, and the
 * light/dark map so the thumbnail and the enlarged view never disagree.
 *
 * This is the default preset: a composition of the headless `Lightbox.*`
 * parts under `./parts`, which carry mechanism and accessibility only. Every
 * pixel of appearance — the glass buttons, the dock, the safe-area padding,
 * the responsive reveal of the side chevrons — lives here.
 */
export function MediaLightbox({
  actions,
  appearance,
  className,
  index,
  items,
  labels,
  onAppearanceChange,
  onExitComplete,
  onIndexChange,
  onOpenChange,
  open,
  origin,
  preload,
  thumbnails,
  toolbar,
  transition = 'flip',
}: MediaLightboxProps): ReactElement | null {
  // All chrome — the dock and the floating controls alike — hides and shows
  // together, so one hook drives both from here rather than each managing
  // its own idle clock and drifting out of sync.
  // A `render` item is a page to read: its chrome stays up (#399). So does
  // an item that failed to load: with the chrome faded away there would be
  // nothing left on screen to tap (#406). And so does a viewer with caller
  // `actions`: the picture is being decided on, and the buttons would fade
  // while it is being looked at (#619). A tap still hides them.
  const [failedIds, setFailedIds] = useState<ReadonlySet<string>>(() => new Set())
  const reportMediaError = useCallback((id: string, failed: boolean) => {
    setFailedIds(current => {
      if (current.has(id) === failed) {
        return current
      }
      const next = new Set(current)
      if (failed) {
        next.add(id)
      } else {
        next.delete(id)
      }
      return next
    })
  }, [])
  const activeItem = items[index]
  const activeFailed = activeItem !== undefined && failedIds.has(activeItem.id)
  const hasActions = Boolean(actions)
  const chrome = useChromeAutoHide(open, hasActions || Boolean(activeItem?.render) || activeFailed)
  const touchRef = useRef(false)

  return (
    <Lightbox.Root
      appearance={appearance}
      index={index}
      items={items}
      labels={labels}
      onAppearanceChange={onAppearanceChange}
      onIndexChange={onIndexChange}
      onOpenChange={onOpenChange}
      open={open}
      origin={origin}
      preload={preload}
      transition={transition}
    >
      <MediaErrorReporterContext.Provider value={reportMediaError}>
        <Lightbox.Portal onExitComplete={onExitComplete}>
          {/*
          Below the thumbnail-strip breakpoint the photo sits on the media
          stage, black in every theme, the way a phone's own photo viewer
          shows it. From `sm` up the backdrop follows the theme.
        */}
          <Lightbox.Backdrop className="a63-MediaLightbox-backdrop" />
          <Lightbox.Content
            className={className}
            onKeyDownCapture={chrome.reveal}
            onPointerMove={revealFor(chrome)}
          >
            <ChromeInsets itemId={activeItem?.id} />
            <Lightbox.Status />
            <ChromeTapToggle
              chrome={chrome}
              onPress={touch => {
                touchRef.current = touch
              }}
            />
            <Lightbox.Viewport
              className="relative min-h-0 flex-1"
              onPointerDown={revealFor(chrome)}
            >
              <Lightbox.Slides>
                {slide => (
                  <Lightbox.Slide
                    className={
                      slide.item.render
                        ? RENDER_SLIDE_CLASS_NAME
                        : hasActions
                          ? CLEAR_SLIDE_CLASS_NAME
                          : undefined
                    }
                    data-paged={items.length > 1 ? '' : undefined}
                    key={slide.item.id}
                  >
                    <SlideCloseArea touchRef={touchRef} />
                    {/*
                    No gutter and no width ceiling: the screen is the frame
                    (less the chrome, in a viewer with `actions`).
                    A cap at the photo's own resolution reads as principled —
                    upscaling past it only magnifies compression — but it also
                    left a 900px photo floating in the middle of a 1920px
                    display, which is a worse answer to "show me this picture"
                    than a few soft pixels. From `sm` up the corner radius
                    stays for the morph to land on, and lifts with the clip
                    under zoom; below it the photo runs edge to edge on the
                    black stage with square corners.
                  */}
                    <Lightbox.Frame className="a63-MediaLightbox-frame">
                      <Lightbox.Zoom>
                        <Lightbox.Media />
                      </Lightbox.Zoom>
                    </Lightbox.Frame>
                  </Lightbox.Slide>
                )}
              </Lightbox.Slides>
              <PresetFloatingChrome chrome={chrome} failed={activeFailed} toolbar={toolbar} />
            </Lightbox.Viewport>
            <Dock actions={actions} chrome={chrome} thumbnails={Boolean(thumbnails)} />
          </Lightbox.Content>
        </Lightbox.Portal>
      </MediaErrorReporterContext.Provider>
    </Lightbox.Root>
  )
}
