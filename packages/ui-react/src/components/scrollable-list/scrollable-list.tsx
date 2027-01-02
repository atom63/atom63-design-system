'use client'

/**
 * Scrollable List Component
 * Generic horizontal scrolling container with chevron navigation
 * Can be used for tabs, buttons, or any scrollable content
 */

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { mergeRefs } from '../../lib/merge-refs'
import { Button } from '../button'
import { ScrollArea } from '../scroll-area'

const scrollableListControlClassNames = {
  button: 'a63-ScrollableList-controlButton',
  icon: 'a63-ScrollableList-controlIcon',
} as const

interface ScrollableListProps extends Omit<React.ComponentProps<'div'>, 'children' | 'className'> {
  children: React.ReactNode
  className?: string
  /**
   * Inline pad on the flex track (CSS length). Use for full-bleed lists whose
   * first/last items should line up with a narrower reading column — the scroll
   * viewport stays full-width; only the content is inset.
   * @example "max(1.5rem, calc((100% - 36rem) / 2 + 1.5rem))"
   */
  contentPad?: string
  /**
   * Offset chevrons from the frame edges (CSS length). Pair with `contentPad`
   * on full-bleed tracks so controls stay on the column rails.
   * @example "max(0px, calc((100% - 36rem) / 2))"
   */
  controlInset?: string
  disabled?: boolean
  /** Drag the list horizontally with a pointer (grab-to-scroll). Off by default. */
  draggable?: boolean
  /** Fade the edges as content overflows (the scroll mask). On by default. */
  mask?: boolean
  /** Accessible name of the control that scrolls towards the start
   *  (default "Scroll left", or "Scroll right" in right-to-left layouts). */
  scrollStartLabel?: string
  /** Accessible name of the control that scrolls towards the end
   *  (default "Scroll right", or "Scroll left" in right-to-left layouts). */
  scrollEndLabel?: string
  showChevrons?: boolean
  wrapLayoutBreakpoint?: number
}

function ScrollableList({
  children,
  className,
  contentPad,
  controlInset,
  showChevrons = true,
  disabled = false,
  draggable = false,
  mask = true,
  ref,
  role,
  scrollEndLabel,
  scrollStartLabel,
  style,
  wrapLayoutBreakpoint,
  ...props
}: ScrollableListProps) {
  const [canScrollStart, setCanScrollStart] = useState(false)
  const [canScrollEnd, setCanScrollEnd] = useState(false)
  const [isRtl, setIsRtl] = useState(false)
  const [useWrapLayout, setUseWrapLayout] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const startButtonRef = useRef<HTMLButtonElement>(null)
  const endButtonRef = useRef<HTMLButtonElement>(null)
  const rootRef = useMemo(() => mergeRefs(containerRef, ref), [ref])

  const getViewport = useCallback(() => {
    return scrollAreaRef.current?.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]')
  }, [])

  const checkScrollPosition = useCallback(() => {
    const viewport = getViewport()
    if (!viewport) return

    // In RTL, scrollLeft runs from 0 at the start towards negative values at the end.
    const rtl = getComputedStyle(viewport).direction === 'rtl'
    const { scrollLeft, scrollWidth, clientWidth } = viewport
    const offset = rtl ? -scrollLeft : scrollLeft
    setIsRtl(rtl)
    setCanScrollStart(offset > 1)
    setCanScrollEnd(offset < scrollWidth - clientWidth - 1)
  }, [getViewport])

  const scrollContent = useCallback(
    (direction: 'start' | 'end') => {
      const viewport = getViewport()
      if (!viewport) return

      // Towards the end is +scrollLeft in LTR and -scrollLeft in RTL.
      const scrollAmount = viewport.clientWidth * (isRtl ? -0.8 : 0.8)
      const targetScroll =
        viewport.scrollLeft + (direction === 'end' ? scrollAmount : -scrollAmount)

      viewport.scrollTo({
        left: targetScroll,
        behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      })
    },
    [getViewport, isRtl]
  )

  // Track container width to determine layout mode (if breakpoint provided)
  useEffect(() => {
    if (!wrapLayoutBreakpoint) return

    const container = containerRef.current
    if (!container) return

    const checkWidth = () => {
      const width = container.getBoundingClientRect().width
      setUseWrapLayout(width >= wrapLayoutBreakpoint)
    }

    checkWidth()

    const resizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(checkWidth)
    })

    resizeObserver.observe(container)
    return () => resizeObserver.disconnect()
  }, [wrapLayoutBreakpoint])

  // `children` is in the dep list on purpose: it re-runs the overflow check when items change.
  useEffect(() => {
    if (useWrapLayout) return

    const immediateCheck = window.setTimeout(checkScrollPosition, 10)
    const delayedCheck = window.setTimeout(checkScrollPosition, 100)

    return () => {
      clearTimeout(immediateCheck)
      clearTimeout(delayedCheck)
    }
  }, [checkScrollPosition, useWrapLayout, children])

  // Drag-to-scroll (grab the list and pull it horizontally)
  useEffect(() => {
    if (!draggable || disabled || useWrapLayout) {
      return
    }
    const viewport = getViewport()
    if (!viewport) {
      return
    }

    let isDown = false
    let startX = 0
    let startScroll = 0
    let moved = false

    const onPointerDown = (event: PointerEvent) => {
      isDown = true
      moved = false
      startX = event.clientX
      startScroll = viewport.scrollLeft
      viewport.dataset.dragging = 'true'
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!isDown) {
        return
      }
      // The button came up outside the list before the drag had the pointer, so no pointerup came.
      if (event.buttons === 0) {
        endDrag(event)
        return
      }
      const dx = event.clientX - startX
      if (!moved && Math.abs(dx) > 3) {
        moved = true
        // Take the pointer once the press is a drag, not before: a captured press sends its click
        // to the viewport, and the button under it never hears it. A pointer that is no longer
        // active (lifted already, or synthesised by a script) cannot be captured; the drag still
        // follows it while it stays over the list.
        try {
          viewport.setPointerCapture(event.pointerId)
        } catch {
          // Drag without capture.
        }
      }
      viewport.scrollLeft = startScroll - dx
    }
    const endDrag = (event: PointerEvent) => {
      if (!isDown) {
        return
      }
      isDown = false
      viewport.dataset.dragging = ''
      if (viewport.hasPointerCapture(event.pointerId))
        viewport.releasePointerCapture(event.pointerId)
    }
    // Swallow the click that ends a drag, so items in the list don't fire.
    const onClickCapture = (event: MouseEvent) => {
      if (moved) {
        event.stopPropagation()
        event.preventDefault()
        moved = false
      }
    }

    viewport.addEventListener('pointerdown', onPointerDown)
    viewport.addEventListener('pointermove', onPointerMove)
    viewport.addEventListener('pointerup', endDrag)
    viewport.addEventListener('pointercancel', endDrag)
    viewport.addEventListener('click', onClickCapture, true)

    return () => {
      viewport.removeEventListener('pointerdown', onPointerDown)
      viewport.removeEventListener('pointermove', onPointerMove)
      viewport.removeEventListener('pointerup', endDrag)
      viewport.removeEventListener('pointercancel', endDrag)
      viewport.removeEventListener('click', onClickCapture, true)
    }
  }, [disabled, draggable, useWrapLayout, getViewport])

  // Track scroll position
  useEffect(() => {
    if (useWrapLayout) return

    const viewport = getViewport()
    if (!viewport) return

    checkScrollPosition()

    viewport.addEventListener('scroll', checkScrollPosition)

    const resizeObserver = new ResizeObserver(checkScrollPosition)
    resizeObserver.observe(viewport)

    const contentContainer = viewport.querySelector<HTMLElement>(':scope > *')
    if (contentContainer) {
      resizeObserver.observe(contentContainer)
    }

    return () => {
      viewport.removeEventListener('scroll', checkScrollPosition)
      resizeObserver.disconnect()
    }
  }, [checkScrollPosition, getViewport, useWrapLayout])

  // A control stays mounted at its edge (hidden and inert), so a keyboard user
  // who scrolls to the end keeps focus: it moves to the other control.
  useLayoutEffect(() => {
    const active = document.activeElement
    if (!canScrollEnd && canScrollStart && active === endButtonRef.current) {
      startButtonRef.current?.focus()
    } else if (!canScrollStart && canScrollEnd && active === startButtonRef.current) {
      endButtonRef.current?.focus()
    }
  }, [canScrollEnd, canScrollStart])

  const bleedStyle =
    contentPad || controlInset
      ? ({
          ...(contentPad ? { '--scrollable-list-content-pad': contentPad } : null),
          ...(controlInset ? { '--scrollable-list-control-inset': controlInset } : null),
          ...style,
        } as React.CSSProperties)
      : style
  // A plain div cannot carry a name, so a named list becomes a group.
  const rootRole = role ?? (props['aria-label'] || props['aria-labelledby'] ? 'group' : undefined)

  // If wrap layout is enabled and we're past breakpoint
  if (wrapLayoutBreakpoint && useWrapLayout) {
    return (
      <div
        {...props}
        className={cn('a63-ScrollableList', className)}
        data-disabled={disabled || undefined}
        data-slot="scrollable-list"
        ref={rootRef}
        role={rootRole}
        style={bleedStyle}
      >
        <div className="a63-ScrollableList-content" data-slot="scrollable-list-content">
          {children}
        </div>
      </div>
    )
  }

  // Horizontal scroll layout
  return (
    <div
      {...props}
      className={cn('a63-ScrollableList', className)}
      data-disabled={disabled || undefined}
      data-draggable={draggable || undefined}
      data-slot="scrollable-list"
      ref={rootRef}
      role={rootRole}
      style={bleedStyle}
    >
      <div className="a63-ScrollableList-frame" data-slot="scrollable-list-frame">
        <ScrollArea
          className="[&_[data-slot=scroll-area-scrollbar][data-orientation=vertical]]:hidden"
          ref={scrollAreaRef}
          // The list only scrolls sideways, so it fades only its inline edges.
          scrollFade={mask && 'horizontal'}
          // Base UI sets `overflow: scroll` inline on the viewport, which a class cannot override.
          viewportProps={{ style: { overflowY: 'hidden' } }}
        >
          <div className="a63-ScrollableList-content" data-slot="scrollable-list-content">
            {children}
          </div>
        </ScrollArea>

        {/* Start chevron (left in LTR, right in RTL; the recipe mirrors the icon) */}
        {showChevrons && !disabled && (
          <div
            className="a63-ScrollableList-control"
            data-side="start"
            data-slot="scrollable-list-control"
            data-visible={canScrollStart || undefined}
            inert={!canScrollStart}
          >
            <Button
              aria-label={scrollStartLabel ?? (isRtl ? 'Scroll right' : 'Scroll left')}
              className={scrollableListControlClassNames.button}
              onClick={() => scrollContent('start')}
              ref={startButtonRef}
              size="icon-lg"
              type="button"
              variant="secondary"
            >
              <ChevronLeft className={scrollableListControlClassNames.icon} />
            </Button>
          </div>
        )}

        {/* End chevron (right in LTR, left in RTL) */}
        {showChevrons && !disabled && (
          <div
            className="a63-ScrollableList-control"
            data-side="end"
            data-slot="scrollable-list-control"
            data-visible={canScrollEnd || undefined}
            inert={!canScrollEnd}
          >
            <Button
              aria-label={scrollEndLabel ?? (isRtl ? 'Scroll left' : 'Scroll right')}
              className={scrollableListControlClassNames.button}
              onClick={() => scrollContent('end')}
              ref={endButtonRef}
              size="icon-lg"
              type="button"
              variant="secondary"
            >
              <ChevronRight className={scrollableListControlClassNames.icon} />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export { ScrollableList, scrollableListControlClassNames }
export type { ScrollableListProps }
