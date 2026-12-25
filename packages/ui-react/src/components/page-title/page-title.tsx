'use client'

import { type PageTitleDisplay, pageTitleContract } from '@atom63/ui-foundation'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { ChevronLeft } from 'lucide-react'
import * as React from 'react'

import { cn } from '../../lib/cn'

export type PageTitleProps = Omit<React.ComponentProps<'div'>, 'title'> & {
  /** The back link at the start of the bar, usually a `PageTitleBack`. */
  back?: React.ReactNode
  /**
   * `large` (default) draws a large title under the bar, which gives way to a compact title in the
   * bar once it scrolls under it. `inline` keeps only the bar, with the title in it.
   */
  display?: PageTitleDisplay
  /** One line under the large title: a count, a date, a status. Hidden with `display="inline"`. */
  meta?: React.ReactNode
  /** The screen's name, rendered as its h1. */
  title: React.ReactNode
  /** The page's actions at the end of the bar: ghost muted icon buttons, at most two or three. */
  trailing?: React.ReactNode
}

/* The scroller the bar sticks in, or null for the page itself, whose scrolling is the viewport's. */
function scrollerOf(element: Element): Element | null {
  for (
    let node = element.parentElement;
    node && node !== document.body;
    node = node.parentElement
  ) {
    if (/auto|scroll|hidden/.test(getComputedStyle(node).overflowY)) return node
  }
  return null
}

/*
 * The title of a phone screen. The root is `display: contents`, so the bar
 * sticks to the top of the scrolling area for the whole page, not only while
 * its own box is in view. An IntersectionObserver watches the h1: once it
 * passes under the bar, `data-collapsed` is set and the bar shows the title
 * itself. The element around it gets `--a63-page-title-bar-size`, how far down
 * the scrolling area the stuck bar reaches (its safe area, and an AppView's top
 * bar that sticks above it, included), so a sticky row in the page sits right
 * under the bar: `sticky top-(--a63-page-title-bar-size)`. Not a page header for wide screens, where the title and the actions
 * sit side by side: use the `page-header` block there.
 */
export function PageTitle({
  back,
  className,
  display = pageTitleContract.defaultDisplay,
  meta,
  title,
  trailing,
  ...props
}: PageTitleProps): React.ReactElement {
  const barRef = React.useRef<HTMLDivElement>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const [collapsed, setCollapsed] = React.useState(false)
  const large = display === 'large'
  usePageTitleBarSize(barRef)

  React.useEffect(() => {
    const heading = headingRef.current
    const bar = barRef.current
    if (!large || !heading || !bar || typeof IntersectionObserver === 'undefined') return
    // Under an AppView's sticky top bar the bar sticks lower: count that in.
    const stuckAt = Number.parseFloat(getComputedStyle(bar).top) || 0
    const barHeight = Math.round(stuckAt + bar.getBoundingClientRect().height)
    const observer = new IntersectionObserver(
      entries => {
        // A fast scroll can report twice in one batch; the last entry is where the heading is now.
        const entry = entries.at(-1)
        if (!entry) return
        // Collapsed only when the heading left over the top, not below the fold.
        // The root's bounds start under the bar; they are null in a cross-origin frame.
        const edge = entry.rootBounds?.top ?? barHeight
        setCollapsed(!entry.isIntersecting && entry.boundingClientRect.top < edge)
      },
      { root: scrollerOf(heading), rootMargin: `-${barHeight}px 0px 0px 0px` }
    )
    observer.observe(heading)
    return () => observer.disconnect()
  }, [large])

  return (
    <div
      className={cn('a63-PageTitle', className)}
      data-collapsed={large && collapsed ? '' : undefined}
      data-display={display}
      data-slot="page-title"
      {...props}
    >
      <div className="a63-PageTitle-bar" data-slot="page-title-bar" ref={barRef}>
        <div className="a63-PageTitle-leading" data-slot="page-title-leading">
          {back}
        </div>
        {large ? (
          <div
            aria-hidden="true"
            className="a63-PageTitle-bar-title"
            data-slot="page-title-bar-title"
          >
            {title}
          </div>
        ) : (
          <h1 className="a63-PageTitle-bar-title" data-slot="page-title-bar-title">
            {title}
          </h1>
        )}
        <div className="a63-PageTitle-trailing" data-slot="page-title-trailing">
          {trailing}
        </div>
      </div>
      {large ? (
        <div className="a63-PageTitle-large" data-slot="page-title-large">
          <h1 className="a63-PageTitle-heading" data-slot="page-title-heading" ref={headingRef}>
            {title}
          </h1>
          {meta ? (
            <p className="a63-PageTitle-meta" data-slot="page-title-meta">
              {meta}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

/*
 * Publishes the stuck bar's lower end on the element the bar sticks within,
 * which is the one around it: a row that has to clear the bar scrolls in there
 * too, and two titles in one document keep apart. The bar's own edge is left
 * out, so a row on the sticky layer covers it and the two read as one surface
 * with one edge, the row's. The offset stays a `var()`, so it follows an
 * AppView's top bar without measuring it again.
 */
function usePageTitleBarSize(barRef: React.RefObject<HTMLDivElement | null>): void {
  React.useLayoutEffect(() => {
    const bar = barRef.current
    let scope = bar?.parentElement?.parentElement
    // A wrapper with no box of its own (another `display: contents`) holds nothing to stick in.
    while (scope?.parentElement && getComputedStyle(scope).display === 'contents') {
      scope = scope.parentElement
    }
    if (!bar || !scope) return
    const target = scope
    const measure = () => {
      // The computed size keeps its fraction of a pixel, which `offsetHeight` would round into a gap.
      const { blockSize, borderBlockEndWidth } = getComputedStyle(bar)
      const size =
        (Number.parseFloat(blockSize) || 0) - (Number.parseFloat(borderBlockEndWidth) || 0)
      target.style.setProperty(
        '--a63-page-title-bar-size',
        `calc(var(--page-title-sticky-top, 0px) + ${size}px)`
      )
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(bar, { box: 'border-box' })
    return () => {
      observer?.disconnect()
      target.style.removeProperty('--a63-page-title-bar-size')
    }
  }, [barRef])
}

export type PageTitleBackProps = useRender.ComponentProps<'a'> & {
  /** Replaces the chevron (lucide ChevronLeft by default). A replacement does not mirror under `dir="rtl"` unless it carries its own mirroring. */
  icon?: React.ReactNode
}

/**
 * The back link: a chevron and the previous screen's name, so the link is named after where it
 * goes. Pass a router's link as `render`.
 */
export function PageTitleBack({
  children,
  className,
  icon,
  render,
  ...props
}: PageTitleBackProps): React.ReactElement {
  return useRender({
    defaultTagName: 'a',
    props: mergeProps<'a'>(
      {
        children: (
          <>
            {icon ?? <ChevronLeft aria-hidden="true" className="a63-PageTitle-back-icon" />}
            <span className="a63-PageTitle-back-label">{children}</span>
          </>
        ),
        className: cn('a63-PageTitle-back', className),
        'data-slot': 'page-title-back',
      } as React.ComponentProps<'a'>,
      props
    ),
    render,
  })
}
