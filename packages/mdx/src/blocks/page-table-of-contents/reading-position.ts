'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/** A heading on the page, as the table of contents lists it. */
export interface ReadingHeading {
  depth: 2 | 3
  id: string
  title: string
}

export interface ReadingPositionOptions {
  /** How far below the top of the scroll container a heading becomes the current one, in px. Default 120. */
  activeOffset?: number
  /**
   * The scroll container, as a selector list tried in order; the first match wins.
   * Default `[data-mdx-scroll-root], #learn-main, main`.
   */
  containerSelector?: string
  /** The headings to track inside the container. Default: h2 and h3 of `[data-mdx-content]` or `article`. */
  headingSelector?: string
}

export interface ActiveHeading {
  /** Every tracked heading, in page order. Each heading gets a unique `id` if it lacks one. */
  headings: ReadingHeading[]
  /** The heading the reader is in, or `null` when the page has none. */
  activeId: string | null
  /** Marks a heading as current right away, before the scroll reaches it (after a click in the contents). */
  setActiveId: (id: string | null) => void
}

const SLUG_CLEANUP_PATTERN = /[^a-z0-9]+/g
const EDGE_DASH_PATTERN = /(^-|-$)/g
export const DEFAULT_ACTIVE_OFFSET = 120
export const DEFAULT_CONTAINER_SELECTOR = '[data-mdx-scroll-root], #learn-main, main'
export const DEFAULT_HEADING_SELECTOR =
  '[data-mdx-content] h2, [data-mdx-content] h3, article h2, article h3'

function slugify(value: string) {
  return (
    value.toLowerCase().trim().replace(SLUG_CLEANUP_PATTERN, '-').replace(EDGE_DASH_PATTERN, '') ||
    'section'
  )
}

function createUniqueId(baseId: string, usedIds: Set<string>) {
  let nextId = baseId
  let suffix = 2

  while (usedIds.has(nextId)) {
    nextId = `${baseId}-${suffix}`
    suffix += 1
  }

  usedIds.add(nextId)
  return nextId
}

/** Lists the headings and gives each a unique id, keeping the ids authors wrote. */
export function buildTocItems(headings: Element[]): ReadingHeading[] {
  const usedIds = new Set<string>()
  const nextItems: ReadingHeading[] = []

  for (const heading of headings) {
    const title = heading.textContent?.trim()
    if (!title) {
      continue
    }

    const baseId = heading.id || slugify(title)
    const id = createUniqueId(baseId, usedIds)
    heading.id = id

    nextItems.push({
      depth: heading.tagName === 'H3' ? 3 : 2,
      id,
      title,
    })
  }

  return nextItems
}

function getContentHeadings(contentRoot: Element, headingSelector: string) {
  return Array.from(contentRoot.querySelectorAll(headingSelector)).filter(
    heading => !heading.closest('[data-page-nav], [data-toc-exclude]')
  )
}

function areHeadingsEqual(currentItems: ReadingHeading[], nextItems: ReadingHeading[]) {
  if (currentItems.length !== nextItems.length) {
    return false
  }

  return currentItems.every((item, index) => {
    const nextItem = nextItems.at(index)
    return (
      item.depth === nextItem?.depth && item.id === nextItem.id && item.title === nextItem.title
    )
  })
}

/** The first element matching a selector list, trying each part in order. */
export function getPreferredElement(selector: string): Element | null {
  const selectors = selector
    .split(',')
    .map(part => part.trim())
    .filter(Boolean)

  for (const selectorPart of selectors) {
    const element = document.querySelector(selectorPart)
    if (element) {
      return element
    }
  }

  return null
}

/** Runs `update` at most once a frame while the container scrolls or the window resizes. */
function subscribeToScroll(contentRoot: Element, update: () => void) {
  let frame = 0
  const schedule = () => {
    if (frame) {
      return
    }

    frame = window.requestAnimationFrame(() => {
      frame = 0
      update()
    })
  }

  contentRoot.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  window.addEventListener('hashchange', schedule)

  return {
    schedule,
    unsubscribe: () => {
      if (frame) {
        window.cancelAnimationFrame(frame)
      }

      contentRoot.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('hashchange', schedule)
    },
  }
}

/**
 * Tracks the headings of a page and the one the reader is in, for a table of
 * contents, a reading rail or a "current section" label of your own. Headless:
 * it renders nothing. It follows headings added or removed after the first render.
 */
export function useActiveHeading({
  activeOffset = DEFAULT_ACTIVE_OFFSET,
  containerSelector = DEFAULT_CONTAINER_SELECTOR,
  headingSelector = DEFAULT_HEADING_SELECTOR,
}: ReadingPositionOptions = {}): ActiveHeading {
  const [headings, setHeadings] = useState<ReadingHeading[]>([])
  const [activeId, setActiveIdState] = useState<string | null>(null)
  const activeIdRef = useRef<string | null>(null)
  const headingsRef = useRef<ReadingHeading[]>([])

  const setActiveId = useCallback((id: string | null) => {
    activeIdRef.current = id
    setActiveIdState(id)
  }, [])

  useEffect(() => {
    const contentRoot = getPreferredElement(containerSelector)
    if (!contentRoot) {
      return
    }

    let elements: Element[] = []
    let items: ReadingHeading[] = []

    const updateActive = () => {
      if (items.length === 0) {
        if (activeIdRef.current !== null) {
          setActiveId(null)
        }

        return
      }

      const totalScroll = contentRoot.scrollHeight - contentRoot.clientHeight
      const activeLine = contentRoot.getBoundingClientRect().top + activeOffset
      let nextActiveId = items.at(0)?.id ?? null

      for (const heading of elements) {
        if (heading.getBoundingClientRect().top > activeLine) {
          break
        }

        nextActiveId = heading.id
      }

      // The last sections of a page can be too short to scroll up to the active
      // line. Once the reader reaches the bottom, the last heading is the one
      // they are reading.
      if (totalScroll > 0 && contentRoot.scrollTop >= totalScroll - 1) {
        nextActiveId = items.at(-1)?.id ?? nextActiveId
      }

      if (activeIdRef.current !== nextActiveId) {
        setActiveId(nextActiveId)
      }
    }

    const scroll = subscribeToScroll(contentRoot, updateActive)

    const refreshHeadings = () => {
      elements = getContentHeadings(contentRoot, headingSelector)
      items = buildTocItems(elements)

      if (!areHeadingsEqual(headingsRef.current, items)) {
        headingsRef.current = items
        setHeadings(items)
      }

      scroll.schedule()
    }

    const observer = new MutationObserver(refreshHeadings)
    refreshHeadings()
    observer.observe(contentRoot, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      scroll.unsubscribe()
    }
  }, [activeOffset, containerSelector, headingSelector, setActiveId])

  return { activeId, headings, setActiveId }
}

/**
 * How far the reader has scrolled the container, from 0 to 100, for a reading
 * progress bar. Updates at most once a frame and ignores changes under 0.1.
 */
export function useScrollProgress({
  containerSelector = DEFAULT_CONTAINER_SELECTOR,
}: Pick<ReadingPositionOptions, 'containerSelector'> = {}): number {
  const [progress, setProgress] = useState(0)
  const progressRef = useRef(0)

  useEffect(() => {
    const contentRoot = getPreferredElement(containerSelector)
    if (!contentRoot) {
      return
    }

    const update = () => {
      const totalScroll = contentRoot.scrollHeight - contentRoot.clientHeight
      const next = totalScroll <= 0 ? 0 : Math.min((contentRoot.scrollTop / totalScroll) * 100, 100)
      if (Math.abs(progressRef.current - next) > 0.1) {
        progressRef.current = next
        setProgress(next)
      }
    }

    const scroll = subscribeToScroll(contentRoot, update)
    // Content that loads in later changes how far there is to scroll.
    const observer = new MutationObserver(scroll.schedule)
    observer.observe(contentRoot, { childList: true, subtree: true })
    scroll.schedule()

    return () => {
      observer.disconnect()
      scroll.unsubscribe()
    }
  }, [containerSelector])

  return progress
}
