import { type SkeletonShape, skeletonContract } from '@atom63/ui-foundation'
import type * as React from 'react'

import { cn } from '../../lib/cn'

export type SkeletonProps = React.ComponentProps<'div'> & {
  /**
   * `block` (default) for media, rows and cards; `text` for a line of text,
   * with the smaller radius text lines take; `circle` for an avatar or icon.
   */
  shape?: SkeletonShape
}

/* Skeleton — a presentational loading placeholder (the muted animated block).
   Size it with className/style; renders a `<div>` with data-slot="skeleton". */
export function Skeleton({
  className,
  shape = skeletonContract.defaultShape,
  ...props
}: SkeletonProps): React.ReactElement {
  return (
    <div
      aria-hidden="true"
      className={cn('a63-Skeleton', className)}
      data-shape={shape}
      data-slot="skeleton"
      {...props}
    />
  )
}
