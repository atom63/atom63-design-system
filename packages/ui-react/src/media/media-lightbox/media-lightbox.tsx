'use client'

import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react'
import { motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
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
function chromeOpacityClassName(): string {
  return cn(
    'opacity-[calc((1-var(--a63-media-lightbox-chrome-hidden,0))*(1-var(--a63-media-lightbox-pull,0)))]',
    'transition-opacity duration-[var(--a63-control-feedback-duration,200ms)] motion-reduce:transition-none'
  )
}

function chromeOpacityStyle(chrome: ChromeAutoHide): CSSProperties {
  return { '--a63-media-lightbox-chrome-hidden': chrome.visible ? '0' : '1' } as CSSProperties
}

/**
 * The preset-private button look every floating and dock control shares.
 *
 * Each control is now a headless `Lightbox.*` part (mechanism and
 * accessibility only, no color, no layout), so this is a className, not a
 * component: `glass` floats on the photo *or* the backdrop margin around it
 * (a non-full-bleed photo leaves that margin exposed), so it carries its own
 * opaque-enough backplate (`.a63-media-lightbox-on-media`) rather than
 * tinting whatever is behind it. `ghost` sits inside the dock, a surface that
 * owns its own background, so it follows the theme like the rest of the
 * dock's text.
 */
function lightboxIconButtonClassName(tone: 'glass' | 'ghost' | 'capsule' = 'glass'): string {
  return cn(
    'flex size-11 items-center justify-center outline-none',
    'transition-colors duration-[var(--a63-control-feedback-duration,200ms)]',
    'disabled:pointer-events-none disabled:opacity-30',
    // The capsule's own surface is drawn by its wrapper, so its buttons carry
    // no border, no background and no radius of their own — two glass pills
    // inside a third would read as a seam rather than one control.
    tone !== 'capsule' && 'rounded-full',
    tone === 'glass' &&
      cn(
        'a63-media-lightbox-on-media',
        'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-(--a63-lightbox-on-media-ring)'
      ),
    tone === 'capsule' &&
      cn(
        'text-[var(--a63-lightbox-on-media-fg)]',
        'hover:bg-[var(--a63-lightbox-on-media-surface-hover)]',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid',
        'focus-visible:outline-(--a63-lightbox-on-media-ring)'
      ),
    tone === 'ghost' &&
      cn(
        'rounded-full text-[var(--a63-text-primary)] hover:bg-[var(--a63-surface-control-hover)]',
        'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-(--a63-focus-ring)'
      )
  )
}

/**
 * The side chevrons. Below `md` they sit on the picture rather than beside it,
 * so the one with nowhere to go steps out of the way instead of resting there
 * dimmed; from `md` up it stays, dimmed, as the gallery's edge.
 */
const CHEVRON_CLASS_NAME = cn(
  lightboxIconButtonClassName('glass'),
  'max-md:data-[disabled]:invisible'
)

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
      className={cn('pointer-events-none absolute inset-0 z-20', chromeOpacityClassName())}
      style={chromeOpacityStyle(chrome)}
    >
      <motion.div
        animate={viewTransition ? undefined : { opacity: 1 }}
        className={cn(
          'pointer-events-none absolute inset-0',
          'pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)]',
          'pl-[env(safe-area-inset-left)]'
        )}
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
          className={cn('absolute top-4 right-4 flex items-center gap-1.5', pointerEventsClassName)}
          data-slot="media-lightbox-controls"
        >
          {/*
            The caller's controls lead the cluster, so the built-in ones keep
            their places from item to item. `data-a63-no-drag` keeps a press
            here out of every gesture, whatever element the caller renders.
          */}
          {toolbarContent != null ? (
            <div
              className="flex items-center gap-1.5"
              data-a63-no-drag=""
              data-slot="media-lightbox-toolbar"
            >
              {toolbarContent}
            </div>
          ) : null}
          <Lightbox.AppearanceToggle className={lightboxIconButtonClassName('glass')} />
          <Lightbox.Destination className={lightboxIconButtonClassName('glass')} />
          {/*
            Zoom's pair shares one capsule — see the divider below. Left out
            for an item that cannot zoom (a `render` page, by default), where
            it would only cover the top of the content.
          */}
          {isZoomable(item) && !failed ? (
            <div
              className={cn(
                'a63-media-lightbox-on-media flex items-center overflow-hidden',
                'rounded-full'
              )}
            >
              <Lightbox.ZoomOut className={lightboxIconButtonClassName('capsule')}>
                <ZoomOut aria-hidden className="size-5" />
              </Lightbox.ZoomOut>
              {/* Hairline, not a gap: the two are one control. */}
              <span
                aria-hidden
                className="h-5 w-px shrink-0 bg-[var(--a63-lightbox-on-media-border)]"
              />
              <Lightbox.ZoomIn className={lightboxIconButtonClassName('capsule')}>
                <ZoomIn aria-hidden className="size-5" />
              </Lightbox.ZoomIn>
            </div>
          ) : null}
          <Lightbox.Close className={lightboxIconButtonClassName('glass')}>
            <X aria-hidden className="size-5" />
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
                'absolute top-1/2 left-2 -translate-y-1/2 md:left-4',
                pointerEventsClassName
              )}
              data-slot="media-lightbox-previous-anchor"
            >
              <Lightbox.Previous className={CHEVRON_CLASS_NAME}>
                <ChevronLeft aria-hidden className="size-5" />
              </Lightbox.Previous>
            </div>
            <div
              className={cn(
                'absolute top-1/2 right-2 -translate-y-1/2 md:right-4',
                pointerEventsClassName
              )}
              data-slot="media-lightbox-next-anchor"
            >
              <Lightbox.Next className={CHEVRON_CLASS_NAME}>
                <ChevronRight aria-hidden className="size-5" />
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
 * while the chrome is up.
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
        'absolute inset-x-0 bottom-0 z-20',
        chromeOpacityClassName(),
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
          className={cn(
            'flex w-full flex-col items-center gap-2.5',
            'px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]',
            'text-[var(--a63-on-media-foreground)] sm:text-[var(--a63-text-primary)]'
          )}
          data-slot="media-lightbox-dock"
        >
          <div className="flex w-full max-w-[min(92vw,1400px)] flex-col items-center gap-2.5">
            {/*
            `dir="auto"` on the counter only. "3 of 7" is a run of digits
            either side of a word, which a right-to-left paragraph reorders
            into "of 7 3"; taking the direction from the text itself keeps an
            English counter readable inside an RTL gallery and lets a
            translated one read right to left. The caption is left alone: it
            is one run of prose, so it never reorders, and `auto` would drag
            its alignment away from the paragraph it belongs to.
          */}
            <div className="flex max-w-full items-baseline justify-center gap-3">
              {item?.caption ? (
                <Lightbox.Caption
                  className={cn(
                    'min-w-0 truncate text-center text-sm',
                    'text-[var(--a63-on-media-foreground)] sm:text-[var(--a63-text-secondary)]'
                  )}
                />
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
                  className={cn(
                    'a63-media-lightbox-on-media shrink-0 rounded-full px-2.5 py-0.5',
                    'font-mono text-xs tabular-nums'
                  )}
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
                className="flex max-w-full items-center justify-start gap-2 overflow-x-auto sm:justify-center"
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
              <Lightbox.Thumbnails className="-m-1 max-w-[calc(100%+--spacing(2))] min-w-0 justify-start p-1 sm:justify-center">
                {thumbnail => (
                  <Lightbox.Thumbnail
                    className={cn(
                      'relative h-11 w-14 shrink-0 snap-center overflow-hidden rounded-md outline-none',
                      'bg-[var(--a63-lightbox-on-media-surface)]',
                      'focus-visible:outline-2 focus-visible:outline-(--a63-lightbox-on-media-ring) focus-visible:outline-solid',
                      // Opacity alone. The thumbs used to scale between
                      // states as well, which put a size change next to the
                      // photo's own dissolve and read as the picture being
                      // zoomed rather than crossfaded.
                      'transition-opacity duration-[var(--a63-control-feedback-duration,200ms)]',
                      'ease-[var(--a63-motion-ease-emphasized,ease-out)] motion-reduce:transition-none',
                      thumbnail.isActive
                        ? 'opacity-100 ring-2 ring-[var(--a63-lightbox-on-media-fg)]'
                        : 'opacity-50 hover:opacity-80'
                    )}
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
      className="absolute inset-0 cursor-default outline-none"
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

/**
 * Publishes how far the chrome reaches in from the top and bottom edges as
 * `--a63-media-lightbox-inset-top` and `-bottom` on the dialog, safe areas
 * included, so `render` content can stay clear of it. Measured from layout
 * (`offsetTop`/`offsetHeight`), which the chrome's fade and slide transforms
 * do not move, and kept current as the dock grows (a caption, an actions row)
 * or the viewport changes.
 */
function ChromeInsets(): null {
  const { rootRef } = useLightboxRefs()

  // A passive effect, not a layout one: a child's layout effect runs before
  // the dialog's own ref is attached, so `rootRef` would still be empty.
  useEffect(() => {
    const root = rootRef.current
    const controls = root?.querySelector<HTMLElement>('[data-slot="media-lightbox-controls"]')
    const dock = root?.querySelector<HTMLElement>('[data-slot="media-lightbox-dock"]')
    if (!root || !controls || !dock) {
      return
    }
    const measure = () => {
      const top = controls.offsetTop + controls.offsetHeight
      root.style.setProperty(
        '--a63-media-lightbox-inset-top',
        `${Math.round(top + CHROME_CLEARANCE_PX)}px`
      )
      root.style.setProperty(
        '--a63-media-lightbox-inset-bottom',
        `${Math.round(dock.offsetHeight)}px`
      )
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
  }, [rootRef])

  return null
}

/**
 * A `render` slide is padded clear of the chrome, which stays up over it (see
 * `useChromeAutoHide`'s `pinned`). The slide is the size container, so content
 * sized `100cqw` by `100cqh` fills exactly the clear area.
 */
const RENDER_SLIDE_CLASS_NAME =
  'pt-[var(--a63-media-lightbox-inset-top)] pb-[var(--a63-media-lightbox-inset-bottom)]'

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
  // nothing left on screen to tap (#406).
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
  const chrome = useChromeAutoHide(open, Boolean(activeItem?.render) || activeFailed)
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
          <Lightbox.Backdrop className="bg-[var(--a63-media-stage)] sm:bg-[var(--a63-surface-page)]" />
          <Lightbox.Content
            className={className}
            onKeyDownCapture={chrome.reveal}
            onPointerMove={revealFor(chrome)}
          >
            <Lightbox.Status />
            <ChromeTapToggle
              chrome={chrome}
              onPress={touch => {
                touchRef.current = touch
              }}
            />
            <Lightbox.Viewport
              className="relative z-10 min-h-0 flex-1"
              onPointerDown={revealFor(chrome)}
            >
              <Lightbox.Slides>
                {slide => (
                  <Lightbox.Slide
                    className={slide.item.render ? RENDER_SLIDE_CLASS_NAME : undefined}
                    key={slide.item.id}
                  >
                    <SlideCloseArea touchRef={touchRef} />
                    {/*
                    No gutter and no width ceiling: the screen is the frame.
                    A cap at the photo's own resolution reads as principled —
                    upscaling past it only magnifies compression — but it also
                    left a 900px photo floating in the middle of a 1920px
                    display, which is a worse answer to "show me this picture"
                    than a few soft pixels. From `sm` up the corner radius
                    stays for the morph to land on, and lifts with the clip
                    under zoom; below it the photo runs edge to edge on the
                    black stage with square corners.
                  */}
                    <Lightbox.Frame className="sm:rounded-2xl">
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
            <ChromeInsets />
          </Lightbox.Content>
        </Lightbox.Portal>
      </MediaErrorReporterContext.Provider>
    </Lightbox.Root>
  )
}
