'use client'

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import * as React from 'react'

import { cn } from '../../lib/cn'

export type LoadingRegionProps = useRender.ComponentProps<'div'> & {
  /** What stands in while loading: skeletons, a Spinner, or both. */
  fallback: React.ReactNode
  /** Whether there is nothing to show yet. Leave it off during a refresh, so the content stays up. */
  loading: boolean
}

const APPEAR = 'a63-loading-region-appear'

/* The hold of a placeholder that is on screen, or undefined when there is nothing to wait for: it is
   still in its delay, has been up long enough, or runs no animation (no stylesheet, no browser). */
function runningHold(element: HTMLElement | null): Animation | undefined {
  return element?.getAnimations?.().find(animation => {
    if ((animation as CSSAnimation).animationName !== APPEAR) return false
    return Number(animation.currentTime) >= Number(animation.effect?.getComputedTiming().delay)
  })
}

/* LoadingRegion — a region that loads: its placeholder, then its content, in one box.
   The placeholder shows only once the load has taken the loading delay, and then stays for
   at least the loading hold, so a fast load never flashes it. Both times are tokens and run
   in CSS (loading-region.native.css), so they count from the first paint, server-rendered
   or not. `aria-busy` is set at once and lasts until the content is in. */
export function LoadingRegion({
  children,
  className,
  fallback,
  loading,
  ref: refProp,
  render,
  ...props
}: LoadingRegionProps): React.ReactElement {
  const ref = React.useRef<HTMLDivElement>(null)
  const [waiting, setWaiting] = React.useState(loading)
  if (loading && !waiting) setWaiting(true)

  // Before paint, so content that is ready does not wait a frame behind an unseen placeholder.
  React.useLayoutEffect(() => {
    if (loading || !waiting) return
    const hold = runningHold(ref.current)
    if (!hold) {
      setWaiting(false)
      return
    }
    let current = true
    const show = () => {
      if (current) setWaiting(false)
    }
    // A cancelled animation (the region was hidden) rejects; the content is ready either way.
    hold.finished.then(show, show)
    return () => {
      current = false
    }
  }, [loading, waiting])

  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(
      {
        'aria-busy': waiting || undefined,
        children: waiting ? fallback : children,
        className: cn('a63-LoadingRegion', className),
        'data-loading': waiting ? '' : undefined,
        'data-slot': 'loading-region',
      } as React.ComponentProps<'div'>,
      props
    ),
    ref: [ref, refProp ?? null],
    render,
  })
}
