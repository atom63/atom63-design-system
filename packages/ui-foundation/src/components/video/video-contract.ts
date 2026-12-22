// Generated from the `contract` block of packages/design/components/video/component.json
// (through packages/ui-foundation/contracts/components/video.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A video element with typed sources and a fallback note.

export const videoSlots = ['video'] as const
export const videoVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type VideoSlot = (typeof videoSlots)[number]
export type VideoVisualArchetype = (typeof videoVisualArchetypes)[number]

export interface VideoContract {
  slots: readonly VideoSlot[]
  visualArchetypes: readonly VideoVisualArchetype[]
}

export const videoContract = {
  slots: videoSlots,
  visualArchetypes: videoVisualArchetypes,
} satisfies VideoContract
