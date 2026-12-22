import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cn } from '../lib/cn'

export interface SectionProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  children: ReactNode
  /**
   * Spaces direct children with a flex gap sized by `spacing`.
   * @default true
   */
  gap?: boolean
  /**
   * Drops the top padding at every breakpoint, for a section that follows another.
   * @default true
   */
  removeTopSpacing?: boolean
  /** @default 'default' */
  spacing?: 'tight' | 'default' | 'loose' | 'generous' | 'spacious'
}

/**
 * A page region: renders `<section>` with a spacing preset. Name the region
 * with `aria-labelledby` pointing at its heading (or `aria-label`), so it is
 * exposed as a region landmark; other props and the ref go to the element.
 */
export function Section({
  children,
  className,
  spacing = 'default',
  removeTopSpacing = true,
  gap = true,
  ...props
}: SectionProps) {
  return (
    <section
      {...props}
      // The page-layout recipe pads and gaps it by its spacing preset (page-layout.css).
      className={cn('a63-Section', gap && 'flex flex-col', className)}
      data-gap={gap ? 'on' : 'off'}
      data-slot="section"
      data-spacing={spacing}
      data-top={removeTopSpacing ? 'flush' : 'spaced'}
    >
      {children}
    </section>
  )
}
