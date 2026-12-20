// Generated from the `contract` block of packages/design/components/mdx-stat-card/component.json
// (through packages/ui-foundation/contracts/components/mdx-stat-card.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX metric card: label, value and a change coloured by its trend.

export const mdxStatCardTrends = ['neutral', 'up', 'down'] as const
export const mdxStatCardSlots = [
  'mdx-stat-card-label',
  'mdx-stat-card-value',
  'mdx-stat-card-change',
] as const
export const mdxStatCardVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxStatCardTrend = (typeof mdxStatCardTrends)[number]
export type MdxStatCardSlot = (typeof mdxStatCardSlots)[number]
export type MdxStatCardVisualArchetype = (typeof mdxStatCardVisualArchetypes)[number]

export interface MdxStatCardContract {
  defaultTrend: MdxStatCardTrend
  trends: readonly MdxStatCardTrend[]
  slots: readonly MdxStatCardSlot[]
  visualArchetypes: readonly MdxStatCardVisualArchetype[]
}

export const mdxStatCardContract = {
  defaultTrend: 'neutral',
  trends: mdxStatCardTrends,
  slots: mdxStatCardSlots,
  visualArchetypes: mdxStatCardVisualArchetypes,
} satisfies MdxStatCardContract
