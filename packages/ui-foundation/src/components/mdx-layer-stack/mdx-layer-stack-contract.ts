// Generated from the `contract` block of packages/design/components/mdx-layer-stack/component.json
// (through packages/ui-foundation/contracts/components/mdx-layer-stack.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX layer stack: numbered layers in one Frame, each read across a few facets.

export const mdxLayerStackStates = ['hover', 'rest'] as const
export const mdxLayerStackSlots = ['mdx-layer-stack'] as const
export const mdxLayerStackVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxLayerStackState = (typeof mdxLayerStackStates)[number]
export type MdxLayerStackSlot = (typeof mdxLayerStackSlots)[number]
export type MdxLayerStackVisualArchetype = (typeof mdxLayerStackVisualArchetypes)[number]

export interface MdxLayerStackContract {
  states: readonly MdxLayerStackState[]
  slots: readonly MdxLayerStackSlot[]
  visualArchetypes: readonly MdxLayerStackVisualArchetype[]
}

export const mdxLayerStackContract = {
  states: mdxLayerStackStates,
  slots: mdxLayerStackSlots,
  visualArchetypes: mdxLayerStackVisualArchetypes,
} satisfies MdxLayerStackContract
