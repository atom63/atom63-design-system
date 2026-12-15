// Generated from the `contract` block of packages/design/components/progressive-blur/component.json
// (through packages/ui-foundation/contracts/components/progressive-blur.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// Stacked backdrop-filter layers, each masked to its own band, so a blur ramps across an edge
// instead of switching on. It is decorative (aria-hidden) and takes no pointer events. Preview until
// its stable evidence is recorded.

// Where the blur sits: along the bottom edge, along the top edge, or across the whole box (`both`,
// which fades in at the top and out at the bottom and ignores the height).
export const progressiveBlurPositions = ['bottom', 'top', 'both'] as const
export const progressiveBlurSlots = ['progressive-blur'] as const
export const progressiveBlurStates = ['rest'] as const
export const progressiveBlurVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type ProgressiveBlurPosition = (typeof progressiveBlurPositions)[number]
export type ProgressiveBlurSlot = (typeof progressiveBlurSlots)[number]
export type ProgressiveBlurState = (typeof progressiveBlurStates)[number]

export interface ProgressiveBlurContract {
  defaultPosition: ProgressiveBlurPosition
  defaultHeight: string
  positions: readonly ProgressiveBlurPosition[]
  slots: readonly ProgressiveBlurSlot[]
  states: readonly ProgressiveBlurState[]
  visualArchetypes: readonly VisualArchetypeId[]
}

export const progressiveBlurContract = {
  defaultPosition: 'bottom',
  defaultHeight: '30%',
  positions: progressiveBlurPositions,
  slots: progressiveBlurSlots,
  states: progressiveBlurStates,
  visualArchetypes: progressiveBlurVisualArchetypes,
} satisfies ProgressiveBlurContract
