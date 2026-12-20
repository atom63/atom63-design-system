// Generated from the `contract` block of packages/design/components/mdx-demo-stage/component.json
// (through packages/ui-foundation/contracts/components/mdx-demo-stage.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX demo stage: a wide framed panel with an accent wash, optional header chrome and a controls
// panel.

export const mdxDemoStageSlots = ['mdx-demo-stage'] as const
export const mdxDemoStageVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxDemoStageSlot = (typeof mdxDemoStageSlots)[number]
export type MdxDemoStageVisualArchetype = (typeof mdxDemoStageVisualArchetypes)[number]

export interface MdxDemoStageContract {
  slots: readonly MdxDemoStageSlot[]
  visualArchetypes: readonly MdxDemoStageVisualArchetype[]
}

export const mdxDemoStageContract = {
  slots: mdxDemoStageSlots,
  visualArchetypes: mdxDemoStageVisualArchetypes,
} satisfies MdxDemoStageContract
