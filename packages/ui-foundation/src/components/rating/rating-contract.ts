// Generated from the `contract` block of packages/design/components/rating/component.json
// (through packages/ui-foundation/contracts/components/rating.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A score out of `max` stars (5 by default). Without `onValueChange` it is read-only: one image
// named "4.5 out of 5", with half stars. With `onValueChange` it is a radio group with one radio per
// star, so arrow keys change the value.

export const ratingSizes = ['sm', 'md'] as const
export const ratingSlots = ['rating', 'rating-item', 'rating-icon'] as const
export const ratingStates = [
  'rest',
  'hover',
  'focus-visible',
  'checked',
  'disabled',
  'read-only',
] as const
export const ratingVisualArchetypes = ['choice'] as const satisfies readonly VisualArchetypeId[]

export type RatingSize = (typeof ratingSizes)[number]
export type RatingSlot = (typeof ratingSlots)[number]
export type RatingState = (typeof ratingStates)[number]
export type RatingVisualArchetype = (typeof ratingVisualArchetypes)[number]

export interface RatingContract {
  defaultSize: RatingSize
  sizes: readonly RatingSize[]
  slots: readonly RatingSlot[]
  states: readonly RatingState[]
  visualArchetypes: readonly RatingVisualArchetype[]
}

export const ratingContract = {
  defaultSize: 'md',
  sizes: ratingSizes,
  slots: ratingSlots,
  states: ratingStates,
  visualArchetypes: ratingVisualArchetypes,
} satisfies RatingContract
