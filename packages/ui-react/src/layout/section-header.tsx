import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

/**
 * Class hooks for index-style page heroes (projects, resources, …): pass them as
 * `titleClassName` and `descriptionClassName`. The section-header recipe sets the
 * hero title in the display font at the 4xl step (6xl from md) and the
 * description at the lg step.
 */
export const pageIndexHeroTitleClassName = 'a63-PageIndexHero-title'

export const pageIndexHeroDescriptionClassName = 'a63-PageIndexHero-description'

export type SectionHeaderLevel = 1 | 2 | 3 | 4 | 5 | 6
export type SectionHeaderVariant =
  'display' | 'primary' | 'secondary' | 'muted' | 'subtle' | 'label'

/**
 * Inline alignment. `start` and `end` follow the writing direction, so `end` is
 * on the left under `dir="rtl"`. `left` and `right` are deprecated aliases of
 * `start` and `end`.
 */
export type SectionHeaderAlign = 'start' | 'center' | 'end' | 'left' | 'right'

export interface SectionHeaderProps {
  /** @default 'start' */
  align?: SectionHeaderAlign
  className?: string
  /** Text or inline content (a link, a count) under the title. */
  description?: ReactNode
  descriptionClassName?: string
  /**
   * Semantic heading level for the title. Visual scale is still controlled by
   * `variant`; use this when the surrounding page hierarchy needs a different
   * heading level than the variant default.
   */
  level?: SectionHeaderLevel
  /** Text or inline content (a badge, a count); the heading element stays the title's. */
  title: ReactNode
  titleClassName?: string
  /** The title element's id, for a `Section`'s `aria-labelledby`. */
  titleId?: string
  variant?: SectionHeaderVariant
}

const headingTags: Record<SectionHeaderLevel, 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'> = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'h4',
  5: 'h5',
  6: 'h6',
} as const

const defaultLevels: Record<SectionHeaderVariant, SectionHeaderLevel | undefined> = {
  display: 1,
  primary: 1,
  secondary: 2,
  muted: 3,
  subtle: 4,
  label: undefined,
}

export function SectionHeader({
  title,
  description,
  className,
  titleClassName,
  descriptionClassName,
  level,
  titleId,
  variant = 'primary',
  align: alignProp = 'start',
}: SectionHeaderProps) {
  const titleLevel = level ?? defaultLevels[variant]
  const TitleTag = titleLevel ? headingTags[titleLevel] : 'p'
  const align = alignProp === 'left' ? 'start' : alignProp === 'right' ? 'end' : alignProp

  return (
    // The section-header recipe sets the type, measure and alignment by variant and align (section-header.css).
    <div
      className={cn('a63-SectionHeader', className)}
      data-align={align}
      data-slot="section-header"
      data-variant={variant}
    >
      <TitleTag
        className={cn('a63-SectionHeader-title', titleClassName)}
        data-slot="section-header-title"
        id={titleId}
      >
        {title}
      </TitleTag>
      {description ? (
        <p
          className={cn('a63-SectionHeader-description', descriptionClassName)}
          data-slot="section-header-description"
        >
          {description}
        </p>
      ) : null}
    </div>
  )
}
