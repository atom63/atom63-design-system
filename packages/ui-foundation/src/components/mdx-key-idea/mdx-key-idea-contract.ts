// Generated from the `contract` block of packages/design/components/mdx-key-idea/component.json
// (through packages/ui-foundation/contracts/components/mdx-key-idea.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX key idea: a labelled takeaway framed on a faint accent wash.

export const mdxKeyIdeaSlots = ['mdx-key-idea-body'] as const
export const mdxKeyIdeaVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxKeyIdeaSlot = (typeof mdxKeyIdeaSlots)[number]
export type MdxKeyIdeaVisualArchetype = (typeof mdxKeyIdeaVisualArchetypes)[number]

export interface MdxKeyIdeaContract {
  slots: readonly MdxKeyIdeaSlot[]
  visualArchetypes: readonly MdxKeyIdeaVisualArchetype[]
}

export const mdxKeyIdeaContract = {
  slots: mdxKeyIdeaSlots,
  visualArchetypes: mdxKeyIdeaVisualArchetypes,
} satisfies MdxKeyIdeaContract
