// Generated from the `contract` block of packages/design/components/mdx-credits/component.json
// (through packages/ui-foundation/contracts/components/mdx-credits.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX credits block: roles and names folded under a Credits disclosure.

export const mdxCreditsStates = ['pressed', 'hover', 'rest'] as const
export const mdxCreditsSlots = ['mdx-credits'] as const
export const mdxCreditsVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxCreditsState = (typeof mdxCreditsStates)[number]
export type MdxCreditsSlot = (typeof mdxCreditsSlots)[number]
export type MdxCreditsVisualArchetype = (typeof mdxCreditsVisualArchetypes)[number]

export interface MdxCreditsContract {
  states: readonly MdxCreditsState[]
  slots: readonly MdxCreditsSlot[]
  visualArchetypes: readonly MdxCreditsVisualArchetype[]
}

export const mdxCreditsContract = {
  states: mdxCreditsStates,
  slots: mdxCreditsSlots,
  visualArchetypes: mdxCreditsVisualArchetypes,
} satisfies MdxCreditsContract
