'use client'

import type { ScrollAreaOrientation } from '@atom63/ui-foundation'
import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area'
import type * as React from 'react'

import { cn } from '../../lib/cn'

export type ScrollAreaViewportProps = Omit<
  ScrollAreaPrimitive.Viewport.Props,
  'children' | 'className' | 'ref'
> & {
  [key: `data-${string}`]: boolean | number | string | undefined
}

export type ScrollAreaScrollFade = boolean | 'both' | 'horizontal' | 'vertical'

function scrollFadeAttribute(scrollFade: ScrollAreaScrollFade): string | undefined {
  if (scrollFade === false) return undefined
  return scrollFade === true ? 'both' : scrollFade
}

const VERTICAL_CONTENT_STYLE: React.CSSProperties = { minWidth: 0 }

function ScrollArea({
  className,
  children,
  orientation = 'both',
  scrollFade = false,
  scrollbarGutter = false,
  showScrollbarOnHover = false,
  viewportClassName,
  viewportProps,
  viewportRef,
  ...props
}: ScrollAreaPrimitive.Root.Props & {
  /**
   * The axes the content scrolls on. `"vertical"` keeps the content as wide as
   * the viewport, so text wraps and a wide child (a code block, a table)
   * scrolls inside its own box instead of widening everything; it shows only
   * the vertical scrollbar. `"horizontal"` shows only the horizontal
   * scrollbar. `"both"` (the default) lets the content grow to its widest
   * child and shows both.
   */
  orientation?: ScrollAreaOrientation
  /**
   * Fade the viewport edges where content overflows. `true` (or `"both"`)
   * fades all four edges; `"horizontal"` or `"vertical"` fades only the edges
   * of that scroll axis. Pick the axis the content scrolls on, so overflow on
   * an axis that never scrolls (such as a hit area poking out of a sideways
   * row) does not fade the content.
   */
  scrollFade?: ScrollAreaScrollFade
  scrollbarGutter?: boolean
  /** Show scrollbar when hovering over the scroll area */
  showScrollbarOnHover?: boolean
  viewportClassName?: string
  viewportProps?: ScrollAreaViewportProps
  viewportRef?: React.Ref<HTMLDivElement>
}) {
  return (
    <ScrollAreaPrimitive.Root
      className={cn('a63-ScrollArea', className)}
      data-orientation={orientation}
      data-show-on-hover={showScrollbarOnHover || undefined}
      data-slot="scroll-area"
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        {...viewportProps}
        className={cn('a63-ScrollArea-viewport', viewportClassName)}
        data-scroll-fade={scrollFadeAttribute(scrollFade)}
        data-scrollbar-gutter={scrollbarGutter || undefined}
        data-slot="scroll-area-viewport"
        ref={viewportRef}
      >
        <ScrollAreaPrimitive.Content
          className="a63-ScrollArea-content"
          data-slot="scroll-area-content"
          // Base UI sets min-width: fit-content inline; a vertical area keeps the viewport's width.
          style={orientation === 'vertical' ? VERTICAL_CONTENT_STYLE : undefined}
        >
          {children}
        </ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      {orientation !== 'horizontal' ? <ScrollBar orientation="vertical" /> : null}
      {orientation !== 'vertical' ? <ScrollBar orientation="horizontal" /> : null}
      {orientation === 'both' ? (
        <ScrollAreaPrimitive.Corner
          className="a63-ScrollArea-corner"
          data-slot="scroll-area-corner"
        />
      ) : null}
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = 'vertical',
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      className={cn('a63-ScrollArea-scrollbar', className)}
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb className="a63-ScrollArea-thumb" data-slot="scroll-area-thumb" />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export { ScrollArea, ScrollBar }
