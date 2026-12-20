import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { gappedClass, type LayoutGap } from '../layout-tokens'

export type StackProps = {
  children: ReactNode
  className?: string
  gap?: LayoutGap
}

export function Stack({ children, className, gap = 'md' }: StackProps) {
  return (
    <div
      className={clsx('flex flex-col', gappedClass, className)}
      data-gap={gap}
      data-slot="mdx-layout"
      data-stack-gap={gap}
    >
      {children}
    </div>
  )
}
