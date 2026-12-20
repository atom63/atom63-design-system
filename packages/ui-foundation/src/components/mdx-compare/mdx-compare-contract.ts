// Generated from the `contract` block of packages/design/components/mdx-compare/component.json
// (through packages/ui-foundation/contracts/components/mdx-compare.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX comparison: a framed title and description over toned items side by side.

export const mdxCompareSlots = ['mdx-compare-items'] as const
export const mdxCompareVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxCompareSlot = (typeof mdxCompareSlots)[number]
export type MdxCompareVisualArchetype = (typeof mdxCompareVisualArchetypes)[number]

export interface MdxCompareContract {
  slots: readonly MdxCompareSlot[]
  visualArchetypes: readonly MdxCompareVisualArchetype[]
}

export const mdxCompareContract = {
  slots: mdxCompareSlots,
  visualArchetypes: mdxCompareVisualArchetypes,
} satisfies MdxCompareContract
