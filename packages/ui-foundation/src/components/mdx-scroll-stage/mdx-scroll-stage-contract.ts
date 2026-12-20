// Generated from the `contract` block of packages/design/components/mdx-scroll-stage/component.json
// (through packages/ui-foundation/contracts/components/mdx-scroll-stage.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX scroll stage: step prose scrolling beside pinned media, stacked in narrow containers.

export const mdxScrollStageSlots = ['mdx-scroll-stage'] as const
export const mdxScrollStageVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxScrollStageSlot = (typeof mdxScrollStageSlots)[number]
export type MdxScrollStageVisualArchetype = (typeof mdxScrollStageVisualArchetypes)[number]

export interface MdxScrollStageContract {
  slots: readonly MdxScrollStageSlot[]
  visualArchetypes: readonly MdxScrollStageVisualArchetype[]
}

export const mdxScrollStageContract = {
  slots: mdxScrollStageSlots,
  visualArchetypes: mdxScrollStageVisualArchetypes,
} satisfies MdxScrollStageContract
