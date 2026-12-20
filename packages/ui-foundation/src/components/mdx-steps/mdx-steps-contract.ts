// Generated from the `contract` block of packages/design/components/mdx-steps/component.json
// (through packages/ui-foundation/contracts/components/mdx-steps.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// MDX steps: numbered badges down a spine, each beside a title and its content.

export const mdxStepsSlots = ['mdx-steps-number'] as const
export const mdxStepsVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxStepsSlot = (typeof mdxStepsSlots)[number]
export type MdxStepsVisualArchetype = (typeof mdxStepsVisualArchetypes)[number]

export interface MdxStepsContract {
  slots: readonly MdxStepsSlot[]
  visualArchetypes: readonly MdxStepsVisualArchetype[]
}

export const mdxStepsContract = {
  slots: mdxStepsSlots,
  visualArchetypes: mdxStepsVisualArchetypes,
} satisfies MdxStepsContract
