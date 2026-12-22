'use client'

import type { ComponentPropsWithoutRef, CSSProperties } from 'react'
import { cn } from '../../lib/cn'
import { containerFrameClassName } from '../max-width'
import { useGridChrome } from './chrome'

export type GridGuidesColumns = 2 | 3 | 4

export interface GridGuidesProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /**
   * Number of equal inset vertical columns (draws columns − 1 inner hairlines).
   * @default 3
   */
  columns?: GridGuidesColumns
}

/**
 * Nested vertical guides inside the chrome width for denser compositions.
 * Hidden below `md` to avoid noise on narrow viewports. The guides sit at their column
 * edges from the start side, so they follow the writing direction.
 */
export function GridGuides({ className, columns = 3, ...props }: GridGuidesProps) {
  const chrome = useGridChrome()
  const maxWidth = chrome?.maxWidth ?? 'default'
  const innerLines = Math.max(columns - 1, 0)

  return (
    <div
      aria-hidden
      className={cn('a63-GridGuides hidden md:block', className)}
      data-slot="grid-guides"
      {...props}
    >
      <div className={cn('a63-GridGuides-frame', containerFrameClassName(maxWidth))}>
        {Array.from({ length: innerLines }, (_, index) => {
          const position = ((index + 1) / columns) * 100
          return (
            <span
              className="a63-GridGuides-guide"
              data-slot="grid-guide"
              key={position}
              style={{ '--grid-guide-at': `${position}%` } as CSSProperties}
            />
          )
        })}
      </div>
    </div>
  )
}
