'use client'

import { Children, useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactElement, ReactNode } from 'react'

import { cn } from '../../lib/cn'

export type InformFlyoutPlacement = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'

/** The measurements the stylesheet draws the stack from. */
type StackStyle = CSSProperties & {
  '--inform-flyout-count': number
  '--inform-flyout-offset'?: string
  '--inform-flyout-front'?: string
  '--inform-flyout-total'?: string
}

type ItemStyle = CSSProperties & {
  '--inform-flyout-index': number
  '--inform-flyout-before'?: string
}

export type InformFlyoutStackProps = {
  children: ReactNode
  placement?: InformFlyoutPlacement
  /**
   * CSS length for the inset on the anchored edge, in place of the recipe's
   * (space-4). Pass app chrome clearance here.
   */
  offset?: string
  className?: string
}

/**
 * Positioned container for the corner flyout stack.
 *
 * Collapsed, it behaves the way a toast stack does: the front card is fully
 * visible and the ones behind it peek out, each a little narrower, so three
 * messages read as one stack rather than three loose cards. Hover — or focus
 * anywhere inside, which is what keeps a keyboard able to reach the back cards
 * — expands it into the full list.
 *
 * The geometry is the recipe's (inform-corner-flyout, part `stack`). Only the
 * heights are measured here, because each expanded card sits below the ones in
 * front of it and their heights depend on their content; the stylesheet turns
 * them into offsets.
 */
export function InformFlyoutStack({
  children,
  className,
  offset,
  placement = 'bottom-right',
}: InformFlyoutStackProps): ReactElement {
  const items = Children.toArray(children)
  const count = items.length

  const [expanded, setExpanded] = useState(false)
  const [heights, setHeights] = useState<number[]>([])
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])

  const measure = useCallback(() => {
    /*
     * Measure the WRAPPER, and with `offsetHeight`.
     *
     * The wrapper because it survives: cards are keyed by message id, so
     * dismissing one swaps every card node below it while the wrappers stay
     * put. An observer bound to the card was left watching a detached node, so
     * heights went stale the moment the set changed — visible as a gap of 26px
     * where 8px belonged, after two dismissals in a row.
     *
     * `offsetHeight` because a collapsed card is scaled down and a bounding
     * rect reports the SCALED height, which placed every expanded card short.
     */
    const next = itemRefs.current.slice(0, count).map(element => element?.offsetHeight ?? 0)
    setHeights(previous =>
      previous.length === next.length && previous.every((value, index) => value === next[index])
        ? previous
        : next
    )
  }, [count])

  // Measure before paint, then keep watching: a card's height changes with a
  // late font, a longer translation, or content that arrives after mount.
  useLayoutEffect(() => {
    measure()
    if (typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(measure)
    for (const element of itemRefs.current.slice(0, count)) {
      if (element != null) observer.observe(element)
    }
    return () => {
      observer.disconnect()
    }
  }, [measure, count, expanded])

  const measured = heights.length === count && heights.some(height => height > 0)
  const heightsBefore = (index: number): number =>
    heights.slice(0, index).reduce((sum, height) => sum + height, 0)

  // Custom properties only: the stylesheet draws the stack from them.
  const stackStyle: StackStyle = {
    '--inform-flyout-count': count,
    ...(offset === undefined ? {} : { '--inform-flyout-offset': offset }),
    ...(measured
      ? {
          '--inform-flyout-front': `${heights[0] ?? 0}px`,
          '--inform-flyout-total': `${heightsBefore(count)}px`,
        }
      : {}),
  }

  const itemStyle = (index: number): ItemStyle => ({
    '--inform-flyout-index': index,
    ...(measured ? { '--inform-flyout-before': `${heightsBefore(index)}px` } : {}),
  })

  return (
    <div
      // The corner's inline edge and the pointer handling live in the
      // stylesheet: the container ignores the pointer and the cards take it
      // back, so the page stays clickable through the gaps between them.
      className={cn('a63-InformFlyoutStack', className)}
      data-expanded={expanded ? '' : undefined}
      data-measured={measured ? '' : undefined}
      data-placement={placement}
      data-slot="inform-flyout-stack"
      data-testid="inform-flyout-stack"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false)
      }}
      onFocus={() => {
        setExpanded(true)
      }}
      onMouseEnter={() => {
        setExpanded(true)
      }}
      onMouseLeave={() => {
        setExpanded(false)
      }}
      style={stackStyle}
    >
      {items.map((item, index) => (
        <div
          className="a63-InformFlyoutStack-item"
          data-slot="inform-flyout-item"
          key={index}
          ref={element => {
            itemRefs.current[index] = element
          }}
          style={itemStyle(index)}
        >
          {item}
        </div>
      ))}
    </div>
  )
}
