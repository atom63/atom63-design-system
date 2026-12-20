import { Skeleton } from '@atom63/ui-react'
import { clsx } from 'clsx'

type MdxPageSkeletonVariant = 'docs' | 'lesson'

export interface MdxPageSkeletonProps {
  className?: string
  showInlineToc?: boolean
  showRail?: boolean
  variant?: MdxPageSkeletonVariant
}

const paragraphRows = [
  { key: 'paragraph-1', width: 'w-full' },
  { key: 'paragraph-2', width: 'w-11/12' },
  { key: 'paragraph-3', width: 'w-4/5' },
] as const

const railRows = [
  { key: 'rail-1', width: 'w-8/12' },
  { key: 'rail-2', width: 'w-11/12' },
  { key: 'rail-3', width: 'w-7/12' },
] as const

function SkeletonRows({ rows }: { rows: readonly { key: string; width: string }[] }) {
  return (
    <div className="mdx-page-skeleton-rows">
      {rows.map(row => (
        <Skeleton className={clsx('mdx-page-skeleton-row', row.width)} key={row.key} shape="text" />
      ))}
    </div>
  )
}

export function MdxPageSkeleton({
  className,
  showInlineToc = true,
  showRail = true,
  variant = 'docs',
}: MdxPageSkeletonProps) {
  const isLesson = variant === 'lesson'

  return (
    <output
      aria-label="Loading page content"
      aria-live="polite"
      className={clsx('mdx-page-skeleton block', className)}
      data-slot="mdx-page-skeleton"
    >
      <div
        className={clsx(
          'mdx-page-skeleton-layout grid w-full min-w-0 grid-cols-1',
          showRail && '2xl:grid-cols-[minmax(0,1fr)_12rem]'
        )}
      >
        <div className="min-w-0">
          <header className="mdx-page-skeleton-header">
            <Skeleton className="mdx-page-skeleton-eyebrow" shape="text" />
            <Skeleton className="mdx-page-skeleton-title w-11/12" shape="text" />
            <Skeleton className="mdx-page-skeleton-lede w-10/12" shape="text" />
            <div className="mdx-page-skeleton-meta">
              <Skeleton className="mdx-page-skeleton-badge" shape="text" />
              {isLesson ? <Skeleton className="mdx-page-skeleton-duration" shape="text" /> : null}
            </div>
          </header>

          {showInlineToc ? (
            <div className="mdx-page-skeleton-toc">
              <Skeleton className="mdx-page-skeleton-toc-title" shape="text" />
              <Skeleton className="mdx-page-skeleton-toc-line" shape="text" />
            </div>
          ) : null}

          <div className="mdx-page-skeleton-sections">
            <section className="mdx-page-skeleton-lead">
              <SkeletonRows rows={paragraphRows} />
              <Skeleton className="mdx-page-skeleton-figure w-full" />
            </section>

            <section className="mdx-page-skeleton-section">
              <Skeleton className="mdx-page-skeleton-heading" shape="text" />
              <SkeletonRows rows={paragraphRows} />
            </section>
          </div>
        </div>

        {showRail ? (
          <aside aria-hidden className="mdx-page-skeleton-rail hidden 2xl:block">
            <div className="mdx-page-skeleton-rail-body">
              <Skeleton className="mdx-page-skeleton-rail-title" shape="text" />
              <SkeletonRows rows={railRows} />
            </div>
          </aside>
        ) : null}
      </div>
    </output>
  )
}
