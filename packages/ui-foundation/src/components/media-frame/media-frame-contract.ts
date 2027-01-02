// Generated from the `contract` block of packages/design/components/media-frame/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// One media box: the ratio and the largest height are values of the picture at hand, not axes, so
// they are props of each renderer.

export const mediaFrameSlots = ['media-frame'] as const
export const mediaFrameStates = ['rest'] as const
export const mediaFrameVisualArchetypes = [
  'surface',
] as const satisfies readonly VisualArchetypeId[]

export type MediaFrameSlot = (typeof mediaFrameSlots)[number]
export type MediaFrameState = (typeof mediaFrameStates)[number]
export type MediaFrameVisualArchetype = (typeof mediaFrameVisualArchetypes)[number]

export interface MediaFrameContract {
  slots: readonly MediaFrameSlot[]
  states: readonly MediaFrameState[]
  visualArchetypes: readonly MediaFrameVisualArchetype[]
}

export const mediaFrameContract = {
  slots: mediaFrameSlots,
  states: mediaFrameStates,
  visualArchetypes: mediaFrameVisualArchetypes,
} satisfies MediaFrameContract
