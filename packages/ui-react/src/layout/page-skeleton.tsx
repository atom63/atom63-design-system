import type * as React from 'react'
import { Skeleton } from '../components/skeleton'
import { cn } from '../lib/cn'

export const DEFAULT_PAGE_SKELETON_COUNT = 6

export interface PageSkeletonProps {
  className?: string
  count?: number
  showFilters?: boolean
  showHeader?: boolean
  variant?: 'list' | 'card' | 'grid'
}

/* PageSkeleton holds the shape of a listing page while it loads: a header, a row of filters and
   the items as a list, cards or a grid. Its lines are Skeletons; their sizes and the gaps between
   them come from the page-skeleton recipe (page-skeleton.css). The grid lays out by the width it
   is given, with container queries. */
function Item({ variant }: { variant: NonNullable<PageSkeletonProps['variant']> }) {
  switch (variant) {
    case 'card':
      return (
        <div className="a63-PageSkeleton-item">
          <Skeleton className="a63-PageSkeleton-cover w-full" />
          <div className="a63-PageSkeleton-lines">
            <Skeleton className="a63-PageSkeleton-heading w-3/4" shape="text" />
            <Skeleton className="a63-PageSkeleton-line w-full" shape="text" />
            <Skeleton className="a63-PageSkeleton-line w-2/3" shape="text" />
            <div className="a63-PageSkeleton-tags">
              <Skeleton className="a63-PageSkeleton-tag" shape="text" />
              <Skeleton className="a63-PageSkeleton-tag-wide" shape="text" />
            </div>
          </div>
        </div>
      )

    case 'grid':
      return (
        <div className="a63-PageSkeleton-item">
          <Skeleton className="a63-PageSkeleton-tile w-full" />
          <div className="a63-PageSkeleton-lines">
            <Skeleton className="a63-PageSkeleton-line w-3/4" shape="text" />
            <Skeleton className="a63-PageSkeleton-caption w-1/2" shape="text" />
          </div>
        </div>
      )

    default:
      return (
        <div className="a63-PageSkeleton-row">
          <Skeleton className="a63-PageSkeleton-thumb" />
          <div className="a63-PageSkeleton-row-lines">
            <Skeleton className="a63-PageSkeleton-line w-full" shape="text" />
            <Skeleton className="a63-PageSkeleton-line w-3/4" shape="text" />
          </div>
        </div>
      )
  }
}

export function PageSkeleton({
  variant = 'list',
  count = DEFAULT_PAGE_SKELETON_COUNT,
  className,
  showFilters = true,
  showHeader = true,
}: PageSkeletonProps): React.ReactElement {
  const items = Array.from({ length: count }, (_, index) => `${variant}-${index + 1}`)

  return (
    <output
      aria-busy="true"
      aria-label="Loading content"
      aria-live="polite"
      className={cn('a63-PageSkeleton', className)}
      data-slot="page-skeleton"
      data-variant={variant}
    >
      {showHeader ? (
        <div className="a63-PageSkeleton-header">
          <Skeleton className="a63-PageSkeleton-title" />
          <Skeleton className="a63-PageSkeleton-lede" />
        </div>
      ) : null}

      {showFilters ? (
        <div className="a63-PageSkeleton-filters">
          <div className="a63-PageSkeleton-chips">
            <Skeleton className="a63-PageSkeleton-chip-sm" />
            <Skeleton className="a63-PageSkeleton-chip-lg" />
            <Skeleton className="a63-PageSkeleton-chip-xl" />
            <Skeleton className="a63-PageSkeleton-chip-md" />
          </div>
          <div className="a63-PageSkeleton-controls">
            <Skeleton className="a63-PageSkeleton-search" />
            <Skeleton className="a63-PageSkeleton-sort" />
          </div>
        </div>
      ) : null}

      <div
        className={cn(
          'a63-PageSkeleton-items',
          variant === 'grid' && 'grid grid-cols-1 @xl:grid-cols-2 @4xl:grid-cols-3'
        )}
      >
        {items.map(id => (
          <Item key={id} variant={variant} />
        ))}
      </div>
    </output>
  )
}
