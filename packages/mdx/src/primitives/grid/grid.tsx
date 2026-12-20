import { clsx } from 'clsx'
import type { CSSProperties, ReactNode } from 'react'
import { gappedClass, type LayoutGap } from '../layout-tokens'

export type GridProps = {
  children: ReactNode
  className?: string
  /**
   * CSS grid-template-columns value, applied once the grid's container is at
   * least 36rem wide (a container query, so a narrow column stays one column
   * at any viewport).
   */
  cols?: string
  gap?: LayoutGap
}

export function Grid({ children, className, cols = '1fr 1fr', gap = 'md' }: GridProps) {
  return (
    <div className="@container">
      <div
        data-gap={gap}
        data-grid=""
        style={{ '--mdx-grid-cols': cols } as CSSProperties}
        className={clsx(
          'grid grid-cols-1',
          gappedClass,
          '@xl:[grid-template-columns:var(--mdx-grid-cols)]',
          className
        )}
      >
        {children}
      </div>
    </div>
  )
}
