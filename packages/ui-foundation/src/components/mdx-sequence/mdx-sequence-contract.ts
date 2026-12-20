// Generated from the `contract` block of packages/design/components/mdx-sequence/component.json
// (through packages/ui-foundation/contracts/components/mdx-sequence.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX sequence: ordered items down a spine, each a marker beside a title and its text.

export const mdxSequenceSlots = [
  'mdx-sequence-title',
  'mdx-sequence-text',
  'mdx-sequence-spine',
] as const
export const mdxSequenceVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxSequenceSlot = (typeof mdxSequenceSlots)[number]
export type MdxSequenceVisualArchetype = (typeof mdxSequenceVisualArchetypes)[number]

export interface MdxSequenceContract {
  slots: readonly MdxSequenceSlot[]
  visualArchetypes: readonly MdxSequenceVisualArchetype[]
}

export const mdxSequenceContract = {
  slots: mdxSequenceSlots,
  visualArchetypes: mdxSequenceVisualArchetypes,
} satisfies MdxSequenceContract
