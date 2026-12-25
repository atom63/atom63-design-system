'use client'

import {
  Button,
  ConnectedPanel,
  ConnectedPanelBody,
  ConnectedPanelContent,
  ConnectedPanelTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@atom63/ui-react'
import { clsx } from 'clsx'
import { ListTree } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type { MouseEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { PAGE_TABLE_OF_CONTENTS_MOTION } from '../../lib/component-motion/page-table-of-contents.generated'

import {
  DEFAULT_ACTIVE_OFFSET,
  DEFAULT_CONTAINER_SELECTOR,
  DEFAULT_HEADING_SELECTOR,
  getPreferredElement,
  type ReadingHeading,
  useActiveHeading,
  useScrollProgress,
} from './reading-position'

export { buildTocItems } from './reading-position'

type TableOfContentsVariant = 'embedded' | 'inline' | 'menu' | 'rail'

type TocItem = ReadingHeading

export interface PageTableOfContentsProps {
  activeOffset?: number
  className?: string
  containerSelector?: string
  headingSelector?: string
  inlinePositionClassName?: string
  label?: string
  onActiveLabelChange?: (label: string) => void
  onNavigate?: () => void
  scrollOffset?: number
  showProgress?: boolean
  smoothScrollDuration?: number
  variant?: TableOfContentsVariant
}

const DEFAULT_INLINE_POSITION_CLASS_NAME =
  'fixed top-[calc(--spacing(14)+--spacing(3))] right-4 z-30 xl:hidden'
const DEFAULT_SCROLL_OFFSET = 96
const DEFAULT_SMOOTH_SCROLL_DURATION = 420
const activeScrollAnimations = new WeakMap<HTMLElement, number>()

function getLinkClass(variant: TableOfContentsVariant) {
  const compactList = variant === 'embedded' || variant === 'inline'

  // The look lives in the mdx-page-toc recipe, keyed on data-layout, data-depth and
  // data-active; only the display stays here.
  return clsx('mdx-toc-link relative', compactList ? 'flex items-center' : 'block')
}

function getLinkLayout(variant: TableOfContentsVariant) {
  return variant === 'rail' ? 'rail' : 'list'
}

function easeOutCubic(progress: number) {
  return 1 - (1 - progress) ** 3
}

function setElementScrollTop(element: HTMLElement, top: number) {
  element.scrollTop = top
}

function scrollElementTo(element: HTMLElement, top: number, smooth: boolean, duration: number) {
  const targetTop = Math.max(0, Math.min(top, element.scrollHeight - element.clientHeight))
  const activeAnimation = activeScrollAnimations.get(element)

  if (activeAnimation) {
    window.cancelAnimationFrame(activeAnimation)
    activeScrollAnimations.delete(element)
  }

  if (!smooth) {
    setElementScrollTop(element, targetTop)
    return
  }

  const startTop = element.scrollTop
  const distance = targetTop - startTop

  if (Math.abs(distance) < 1) {
    return
  }

  const startTime = performance.now()

  const step = (time: number) => {
    const elapsed = time - startTime
    const progress = Math.min(elapsed / duration, 1)
    const eased = easeOutCubic(progress)

    setElementScrollTop(element, startTop + distance * eased)

    if (progress < 1) {
      activeScrollAnimations.set(element, window.requestAnimationFrame(step))
    } else {
      activeScrollAnimations.delete(element)
    }
  }

  activeScrollAnimations.set(element, window.requestAnimationFrame(step))
}

/** Responsive article page navigation for MDX headings. */
export function PageTableOfContents({
  activeOffset = DEFAULT_ACTIVE_OFFSET,
  className,
  containerSelector = DEFAULT_CONTAINER_SELECTOR,
  headingSelector = DEFAULT_HEADING_SELECTOR,
  inlinePositionClassName = DEFAULT_INLINE_POSITION_CLASS_NAME,
  label = 'On this page',
  onActiveLabelChange,
  onNavigate,
  scrollOffset = DEFAULT_SCROLL_OFFSET,
  showProgress = true,
  smoothScrollDuration = DEFAULT_SMOOTH_SCROLL_DURATION,
  variant = 'rail',
}: PageTableOfContentsProps) {
  const {
    activeId,
    headings: items,
    setActiveId,
  } = useActiveHeading({ activeOffset, containerSelector, headingSelector })
  const scrollProgress = useScrollProgress({ containerSelector })
  const [menuOpen, setMenuOpen] = useState(false)
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const activeItem = items.find(item => item.id === activeId)
  const activeLabel = activeItem?.title ?? label
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    onActiveLabelChange?.(activeLabel)
  }, [activeLabel, onActiveLabelChange])

  const handleItemClick = (event: MouseEvent<HTMLAnchorElement>, item: TocItem) => {
    const target = document.getElementById(item.id)
    if (!target) {
      return
    }

    event.preventDefault()
    setActiveId(item.id)
    setMenuOpen(false)
    onNavigate?.()

    const contentRoot = getPreferredElement(containerSelector)
    if (!(contentRoot instanceof HTMLElement)) {
      target.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      })
      return
    }

    const targetTop = target.getBoundingClientRect().top
    const containerTop = contentRoot.getBoundingClientRect().top
    const scrollTop = targetTop - containerTop + contentRoot.scrollTop - scrollOffset

    scrollElementTo(contentRoot, scrollTop, !reducedMotion, smoothScrollDuration)
  }

  useEffect(() => {
    setPortalRoot(document.body)
  }, [])

  useEffect(() => {
    if (!menuOpen || variant !== 'inline') {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (menuRef.current?.contains(event.target as Node)) {
        return
      }

      setMenuOpen(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen, variant])

  if (items.length === 0) {
    return null
  }

  if (variant === 'embedded') {
    return (
      <nav
        aria-label={label}
        className={clsx('mdx-toc mdx-toc-links flex flex-col', className)}
        data-slot="mdx-page-toc"
      >
        {items.map(item => (
          <a
            aria-current={item.id === activeId ? 'location' : undefined}
            className={getLinkClass(variant)}
            data-active={item.id === activeId}
            data-depth={item.depth}
            data-layout={getLinkLayout(variant)}
            href={`#${item.id}`}
            key={item.id}
            onClick={event => handleItemClick(event, item)}
          >
            {item.title}
          </a>
        ))}
      </nav>
    )
  }

  if (variant === 'menu') {
    return (
      <DropdownMenu onOpenChange={setMenuOpen} open={menuOpen}>
        <DropdownMenuTrigger
          render={
            <Button
              aria-label={`Open ${label.toLowerCase()}`}
              className={className}
              size="sm"
              type="button"
              variant="outline"
            />
          }
        >
          <ListTree aria-hidden />
          {label}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="mdx-toc-menu overflow-y-auto">
          {items.map(item => (
            <DropdownMenuItem
              key={item.id}
              render={
                <a
                  aria-current={item.id === activeId ? 'location' : undefined}
                  data-depth={item.depth}
                  href={`#${item.id}`}
                  onClick={event => handleItemClick(event, item)}
                >
                  <span className={clsx(item.depth === 3 && 'mdx-toc-menu-indent')}>
                    {item.title}
                  </span>
                </a>
              }
            />
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  if (variant === 'inline') {
    if (!portalRoot) {
      return null
    }

    return createPortal(
      <div
        className={clsx('mdx-toc pointer-events-none', inlinePositionClassName, className)}
        data-page-nav=""
        ref={menuRef}
      >
        <ConnectedPanel
          className="pointer-events-auto"
          collapsedWidth={192}
          expandedWidth={256}
          onOpenChange={setMenuOpen}
          open={menuOpen}
        >
          <ConnectedPanelTrigger
            aria-label="Open page navigation"
            className="mdx-toc-trigger"
            icon={<ListTree aria-hidden className="mdx-toc-icon shrink-0" />}
            summary={activeLabel}
          />
          {showProgress ? (
            <span className="pointer-events-none absolute inset-x-0 bottom-0">
              <motion.span
                animate={{ scaleX: scrollProgress / 100 }}
                className="mdx-toc-progress block origin-left"
                initial={false}
                transition={
                  reducedMotion ? { duration: 0 } : PAGE_TABLE_OF_CONTENTS_MOTION.progress
                }
              />
            </span>
          ) : null}
          <ConnectedPanelContent>
            <ConnectedPanelBody className="mdx-toc-panel-body">
              <nav
                aria-label={label}
                className="mdx-toc-links flex flex-col"
                data-slot="mdx-page-toc"
              >
                <div className="mdx-toc-scroller scrollbar-reveal overflow-y-auto overscroll-contain">
                  {items.map(item => (
                    <a
                      aria-current={item.id === activeId ? 'location' : undefined}
                      className={getLinkClass(variant)}
                      data-active={item.id === activeId}
                      data-depth={item.depth}
                      data-layout={getLinkLayout(variant)}
                      href={`#${item.id}`}
                      key={item.id}
                      onClick={event => handleItemClick(event, item)}
                    >
                      {item.title}
                    </a>
                  ))}
                </div>
              </nav>
            </ConnectedPanelBody>
          </ConnectedPanelContent>
        </ConnectedPanel>
      </div>,
      portalRoot
    )
  }

  return (
    // The nav is the landmark; an aside around it would nest a second one in the page's main.
    <div className={clsx('not-mdx mdx-toc mdx-page-nav hidden xl:block', className)}>
      <nav
        aria-label={label}
        className="mdx-toc-rail-nav flex flex-col"
        data-page-nav=""
        data-slot="mdx-page-toc"
      >
        <p className="mdx-toc-title flex items-center">
          <ListTree aria-hidden className="mdx-toc-title-icon" />
          {label}
        </p>
        <div className="mdx-toc-links flex flex-col">
          {items.map(item => (
            <a
              aria-current={item.id === activeId ? 'location' : undefined}
              className={getLinkClass(variant)}
              data-active={item.id === activeId}
              data-depth={item.depth}
              data-layout={getLinkLayout(variant)}
              href={`#${item.id}`}
              key={item.id}
              onClick={event => handleItemClick(event, item)}
            >
              {item.title}
            </a>
          ))}
        </div>
      </nav>
    </div>
  )
}
