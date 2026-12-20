// Generated from the `contract` block of packages/design/components/mdx-doc-example/component.json
// (through packages/ui-foundation/contracts/components/mdx-doc-example.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX example: a live preview and its source as two tabs in a technical frame.

export const mdxDocExampleSlots = ['mdx-doc-example'] as const
export const mdxDocExampleVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxDocExampleSlot = (typeof mdxDocExampleSlots)[number]
export type MdxDocExampleVisualArchetype = (typeof mdxDocExampleVisualArchetypes)[number]

export interface MdxDocExampleContract {
  slots: readonly MdxDocExampleSlot[]
  visualArchetypes: readonly MdxDocExampleVisualArchetype[]
}

export const mdxDocExampleContract = {
  slots: mdxDocExampleSlots,
  visualArchetypes: mdxDocExampleVisualArchetypes,
} satisfies MdxDocExampleContract
