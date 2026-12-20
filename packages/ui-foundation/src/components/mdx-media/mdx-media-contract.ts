// Generated from the `contract` block of packages/design/components/mdx-media/component.json
// (through packages/ui-foundation/contracts/components/mdx-media.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The MDX media foundation: the rounded media frame, the aside, and the lightbox trigger with its
// on-media zoom badge.

export const mdxMediaStates = ['focus-visible', 'hover', 'no-hover', 'rest'] as const
export const mdxMediaSlots = ['mdx-media'] as const
export const mdxMediaVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxMediaState = (typeof mdxMediaStates)[number]
export type MdxMediaSlot = (typeof mdxMediaSlots)[number]
export type MdxMediaVisualArchetype = (typeof mdxMediaVisualArchetypes)[number]

export interface MdxMediaContract {
  states: readonly MdxMediaState[]
  slots: readonly MdxMediaSlot[]
  visualArchetypes: readonly MdxMediaVisualArchetype[]
}

export const mdxMediaContract = {
  states: mdxMediaStates,
  slots: mdxMediaSlots,
  visualArchetypes: mdxMediaVisualArchetypes,
} satisfies MdxMediaContract
