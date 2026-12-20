// Generated from the `contract` block of packages/design/components/mdx-example/component.json
// (through packages/ui-foundation/contracts/components/mdx-example.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX example: a live component on a dotted frame, with an optional title and description.

export const mdxExamplePlacements = ['standalone', 'embedded'] as const
export const mdxExampleAligns = ['center', 'start'] as const
export const mdxExampleStates = ['rest'] as const
export const mdxExampleSlots = ['mdx-example'] as const
export const mdxExampleVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxExamplePlacement = (typeof mdxExamplePlacements)[number]
export type MdxExampleAlign = (typeof mdxExampleAligns)[number]
export type MdxExampleState = (typeof mdxExampleStates)[number]
export type MdxExampleSlot = (typeof mdxExampleSlots)[number]
export type MdxExampleVisualArchetype = (typeof mdxExampleVisualArchetypes)[number]

export interface MdxExampleContract {
  defaultPlacement: MdxExamplePlacement
  defaultAlign: MdxExampleAlign
  placements: readonly MdxExamplePlacement[]
  aligns: readonly MdxExampleAlign[]
  states: readonly MdxExampleState[]
  slots: readonly MdxExampleSlot[]
  visualArchetypes: readonly MdxExampleVisualArchetype[]
}

export const mdxExampleContract = {
  defaultPlacement: 'standalone',
  defaultAlign: 'center',
  placements: mdxExamplePlacements,
  aligns: mdxExampleAligns,
  states: mdxExampleStates,
  slots: mdxExampleSlots,
  visualArchetypes: mdxExampleVisualArchetypes,
} satisfies MdxExampleContract
