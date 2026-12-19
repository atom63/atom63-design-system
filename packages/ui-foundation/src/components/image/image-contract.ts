// Generated from the `contract` block of packages/design/components/image/component.json
// (through packages/ui-foundation/contracts/components/image.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The system's picture: a reserved box, a loading Skeleton and a hairline edge inside it.

export const imageSlots = ['image'] as const
export const imageVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type ImageSlot = (typeof imageSlots)[number]
export type ImageVisualArchetype = (typeof imageVisualArchetypes)[number]

export interface ImageContract {
  slots: readonly ImageSlot[]
  visualArchetypes: readonly ImageVisualArchetype[]
}

export const imageContract = {
  slots: imageSlots,
  visualArchetypes: imageVisualArchetypes,
} satisfies ImageContract
