'use client'

import { type ProseSize, proseContract } from '@atom63/ui-foundation'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import * as React from 'react'

import { cn } from '../../lib/cn'

export type ProseProps = useRender.ComponentProps<'div'> & {
  /** The reading size: `sm` for a panel or window, `md` for an article, `lg` for a long read. */
  size?: ProseSize
}

/* A code block or table wider than the column scrolls inside itself. The HTML
   comes from Markdown, so nothing in it can take focus: Prose makes each one
   that overflows focusable, so a keyboard can scroll it (WCAG 2.1.1), and takes
   that back when it fits again. It watches the content and the width. */
function useScrollableBlocks(root: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    const element = root.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const update = () => {
      for (const block of element.querySelectorAll<HTMLElement>('pre, table')) {
        const overflowing = block.scrollWidth > block.clientWidth
        const marked = block.hasAttribute('data-prose-scroll')
        if (overflowing && !marked && !block.hasAttribute('tabindex')) {
          block.setAttribute('tabindex', '0')
          block.setAttribute('data-prose-scroll', '')
        } else if (!overflowing && marked) {
          block.removeAttribute('tabindex')
          block.removeAttribute('data-prose-scroll')
        }
      }
    }
    update()
    const resize = new ResizeObserver(update)
    resize.observe(element)
    const mutation = new MutationObserver(update)
    mutation.observe(element, { childList: true, subtree: true, characterData: true })
    return () => {
      resize.disconnect()
      mutation.disconnect()
    }
  }, [root])
}

/*
 * Prose sets plain HTML that Markdown, a CMS or an agent produced — headings,
 * paragraphs, links, lists (GFM task lists too), quotes, code, tables, images
 * and rules — in the system's type ramp and reading colours. Wrap the output of
 * react-markdown, marked or stored HTML in it instead of styling each element.
 * It is not for MDX documents: @atom63/mdx maps those elements to DS components
 * and blocks. Its rules have no specificity, so a class on an element inside
 * wins. Renders a <div>; pass `render={<article />}` for a standalone document.
 */
export function Prose({
  className,
  ref,
  render,
  size = proseContract.defaultSize,
  ...props
}: ProseProps): React.ReactElement {
  const rootRef = React.useRef<HTMLDivElement>(null)
  useScrollableBlocks(rootRef)
  const defaultProps = {
    className: cn('a63-Prose', className),
    'data-size': size,
    'data-slot': 'prose',
  }
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(defaultProps, props),
    ref: ref ? [ref, rootRef] : rootRef,
    render,
  })
}
