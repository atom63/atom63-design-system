// Generated from the `contract` block of packages/design/components/mdx-comparison-pair/component.json
// (through packages/ui-foundation/contracts/components/mdx-comparison-pair.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX before-and-after pair: two labelled sides in one framed panel, with an optional slow-motion
// switch.

export const mdxComparisonPairSides = ['before', 'after'] as const
export const mdxComparisonPairSlots = ['mdx-comparison-pair'] as const
export const mdxComparisonPairVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxComparisonPairSide = (typeof mdxComparisonPairSides)[number]
export type MdxComparisonPairSlot = (typeof mdxComparisonPairSlots)[number]
export type MdxComparisonPairVisualArchetype = (typeof mdxComparisonPairVisualArchetypes)[number]

export interface MdxComparisonPairContract {
  defaultSide: MdxComparisonPairSide
  sides: readonly MdxComparisonPairSide[]
  slots: readonly MdxComparisonPairSlot[]
  visualArchetypes: readonly MdxComparisonPairVisualArchetype[]
}

export const mdxComparisonPairContract = {
  defaultSide: 'after',
  sides: mdxComparisonPairSides,
  slots: mdxComparisonPairSlots,
  visualArchetypes: mdxComparisonPairVisualArchetypes,
} satisfies MdxComparisonPairContract
