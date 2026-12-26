// Generated from the `contract` block of packages/design/components/video-dialog/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A modal film player on the overlay layer: a scrim and a centred player on the media stage.

export const videoDialogStates = ['starting', 'ending', 'rest'] as const
export const videoDialogSlots = ['video-dialog'] as const
export const videoDialogVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type VideoDialogState = (typeof videoDialogStates)[number]
export type VideoDialogSlot = (typeof videoDialogSlots)[number]
export type VideoDialogVisualArchetype = (typeof videoDialogVisualArchetypes)[number]

export interface VideoDialogContract {
  states: readonly VideoDialogState[]
  slots: readonly VideoDialogSlot[]
  visualArchetypes: readonly VideoDialogVisualArchetype[]
}

export const videoDialogContract = {
  states: videoDialogStates,
  slots: videoDialogSlots,
  visualArchetypes: videoDialogVisualArchetypes,
} satisfies VideoDialogContract
