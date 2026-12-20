import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { mdxStyles } from '../../mdx-styles'

export type StatGridProps = {
  children: ReactNode
  className?: string
}

/**
 * MDX `StatGrid` block — a static, SSR-safe responsive grid for laying out
 * `StatCard`s (or any children). Adds prose-context block spacing.
 */
function StatGrid({ children, className }: StatGridProps) {
  return (
    <div
      className={clsx('not-mdx mdx-block @container', mdxStyles.spacing.block, className)}
      data-mdx-width="wide"
    >
      <div className="mdx-stat-grid grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3">
        {children}
      </div>
    </div>
  )
}

export { StatGrid }
