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

/*
 * The title of a phone screen. The root is `display: contents`, so the bar
 * sticks to the top of the scrolling area for the whole page, not only while
 * its own box is in view. An IntersectionObserver watches the h1: once it
 * passes under the bar, `data-collapsed` is set and the bar shows the title
 * itself. Not a page header for wide screens, where the title and the actions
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

  React.useEffect(() => {
    const heading = headingRef.current
    const bar = barRef.current
    if (!large || !heading || !bar || typeof IntersectionObserver === 'undefined') return
    const barHeight = Math.round(bar.getBoundingClientRect().height)
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        // Collapsed only when the heading left over the top, not below the fold.
        setCollapsed(!entry.isIntersecting && entry.boundingClientRect.top < barHeight)
      },
      { rootMargin: `-${barHeight}px 0px 0px 0px` }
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
