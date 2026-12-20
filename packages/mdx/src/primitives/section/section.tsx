import { clsx } from 'clsx'
import type { ReactNode } from 'react'

export type SectionWidth = 'column' | 'wide' | 'bleed'

export type SectionProps = {
  children: ReactNode
  className?: string
  width?: SectionWidth
}

export function Section({ children, className, width = 'column' }: SectionProps) {
  return (
    <section
      className={clsx('mdx-section', className)}
      data-mdx-width={width}
      data-section-width={width}
    >
      {children}
    </section>
  )
}
