'use client'

import { type ProseSize, proseContract } from '@atom63/ui-foundation'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type * as React from 'react'

import { cn } from '../../lib/cn'

export type ProseProps = useRender.ComponentProps<'div'> & {
  /** The reading size: `sm` for a panel or window, `md` for an article, `lg` for a long read. */
  size?: ProseSize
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
  render,
  size = proseContract.defaultSize,
  ...props
}: ProseProps): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Prose', className),
    'data-size': size,
    'data-slot': 'prose',
  }
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(defaultProps, props),
    render,
  })
}
