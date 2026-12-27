'use client'

import * as React from 'react'

/** How close to the bottom, in CSS pixels, still counts as reading the newest turn. */
const BOTTOM_THRESHOLD = 48

export interface ChatAutoScroll {
  /** True while the reader is at the newest turn, so new content keeps the view at the bottom. */
  following: boolean
  /** Scrolls to the newest turn and follows it again. Smooth unless reduced motion is on. */
  scrollToLatest: (behavior?: ScrollBehavior) => void
}

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  )
}

/*
 * Keeps a chat's scroll container at its newest turn while the reader is there.
 * Content that grows in place (a reply streaming in) fires no scroll event, so
 * the hook watches the size of the container's first child: when it grows and
 * the reader was at the bottom, the container jumps to the bottom at once (a
 * smooth scroll would lag behind the tokens). It does the same when the container
 * itself gets shorter, as a phone's keyboard or a taller composer makes it. Once the reader scrolls up it
 * stops following until they scroll back down or call `scrollToLatest`. The
 * container starts at the bottom, before the first paint.
 */
export function useChatAutoScroll(
  containerRef: React.RefObject<HTMLElement | null>
): ChatAutoScroll {
  const [following, setFollowing] = React.useState(true)
  // Read by the observer without re-subscribing on every change.
  const followingRef = React.useRef(true)
  const heightRef = React.useRef(0)
  const clientHeightRef = React.useRef(0)

  const follow = React.useCallback((next: boolean) => {
    followingRef.current = next
    setFollowing(next)
  }, [])

  const scrollToLatest = React.useCallback(
    (behavior?: ScrollBehavior) => {
      const element = containerRef.current
      if (!element) return
      element.scrollTo({
        behavior: behavior ?? (reducedMotion() ? 'auto' : 'smooth'),
        top: element.scrollHeight,
      })
      follow(true)
    },
    [containerRef, follow]
  )

  React.useLayoutEffect(() => {
    const element = containerRef.current
    if (!element) return
    element.scrollTop = element.scrollHeight
    heightRef.current = element.scrollHeight
  }, [containerRef])

  React.useEffect(() => {
    const element = containerRef.current
    if (!element) return
    const onScroll = () => {
      const distance = element.scrollHeight - element.scrollTop - element.clientHeight
      const atBottom = distance <= BOTTOM_THRESHOLD
      if (atBottom !== followingRef.current) follow(atBottom)
    }
    element.addEventListener('scroll', onScroll, { passive: true })
    return () => element.removeEventListener('scroll', onScroll)
  }, [containerRef, follow])

  React.useEffect(() => {
    const element = containerRef.current
    const content = element?.firstElementChild
    if (!element || !content || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      const height = element.scrollHeight
      const shorter = element.clientHeight < clientHeightRef.current
      if ((height > heightRef.current || shorter) && followingRef.current) {
        element.scrollTop = height
      }
      heightRef.current = height
      clientHeightRef.current = element.clientHeight
    })
    observer.observe(content)
    observer.observe(element)
    heightRef.current = element.scrollHeight
    clientHeightRef.current = element.clientHeight
    return () => observer.disconnect()
  }, [containerRef])

  return { following, scrollToLatest }
}
