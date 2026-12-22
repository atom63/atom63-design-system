// Generated from the `contract` block of packages/design/components/video-modal/component.json
// (through packages/ui-foundation/contracts/components/video-modal.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A playing film preview with a full-screen trigger over it that opens VideoDialog.

export const videoModalStates = ['focus-visible', 'hover', 'rest'] as const
export const videoModalSlots = ['video-modal'] as const
export const videoModalVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type VideoModalState = (typeof videoModalStates)[number]
export type VideoModalSlot = (typeof videoModalSlots)[number]
export type VideoModalVisualArchetype = (typeof videoModalVisualArchetypes)[number]

export interface VideoModalContract {
  states: readonly VideoModalState[]
  slots: readonly VideoModalSlot[]
  visualArchetypes: readonly VideoModalVisualArchetype[]
}

export const videoModalContract = {
  states: videoModalStates,
  slots: videoModalSlots,
  visualArchetypes: videoModalVisualArchetypes,
} satisfies VideoModalContract
