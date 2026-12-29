import { type SkeletonShape, skeletonContract, type SkeletonTone } from '@atom63/ui-foundation'
import type * as React from 'react'

import { cn } from '../../lib/cn'

export type SkeletonProps = React.ComponentProps<'div'> & {
  /** The light that sweeps across it. Turn it off on a board of many placeholders. */
  animated?: boolean
  /**
   * `block` (default) for media, rows and cards; `line` for a line of type,
   * placed in the part that will hold the words: it is as tall as a line there
   * and takes only a width; `text` for text-like pieces you size yourself;
   * `circle` for an avatar or icon.
   */
  shape?: SkeletonShape
  /**
   * `neutral` (default) on the system's surfaces; `ink` on a coloured face or
   * a picture, drawn from the text colour there.
   */
  tone?: SkeletonTone
}

/* Skeleton — a presentational loading placeholder (the muted animated block).
   Size it with className/style; renders a `<div>` with data-slot="skeleton",
   and a `line` a `<span>`, so a paragraph or a heading can hold it. */
export function Skeleton({
  animated = true,
  className,
  shape = skeletonContract.defaultShape,
  tone = skeletonContract.defaultTone,
  ...props
}: SkeletonProps): React.ReactElement {
  const Element = (shape === 'line' ? 'span' : 'div') as 'div'

  return (
    <Element
      aria-hidden="true"
      className={cn('a63-Skeleton', className)}
      data-animated={animated ? undefined : 'false'}
      data-shape={shape}
      data-slot="skeleton"
      data-tone={tone}
      {...props}
    />
  )
}
