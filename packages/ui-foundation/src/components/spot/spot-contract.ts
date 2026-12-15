// Generated from the `contract` block of packages/design/components/spot/component.json
// (through packages/ui-foundation/contracts/components/spot.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A small geometric illustration drawn from the category palette, for onboarding steps, empty states
// and feature intros that have no artwork. It is decorative: the shapes are hidden from assistive
// technology, and an optional centred mark (an icon or a glyph) is the only content.

export const spotCompositions = ['orbit', 'stack', 'scatter'] as const
export const spotAspects = ['square', 'wide'] as const
export const spotPlates = ['muted', 'none'] as const
export const spotHues = [
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'sky',
  'blue',
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
  'neutral',
] as const
export const spotSlots = ['spot', 'spot-shape', 'spot-mark'] as const
export const spotStates = ['rest'] as const
export const spotVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]

export type SpotComposition = (typeof spotCompositions)[number]
export type SpotAspect = (typeof spotAspects)[number]
export type SpotPlate = (typeof spotPlates)[number]
export type SpotHue = (typeof spotHues)[number]
export type SpotSlot = (typeof spotSlots)[number]
export type SpotState = (typeof spotStates)[number]
export type SpotVisualArchetype = (typeof spotVisualArchetypes)[number]

export interface SpotContract {
  defaultComposition: SpotComposition
  compositions: readonly SpotComposition[]
  defaultAspect: SpotAspect
  aspects: readonly SpotAspect[]
  defaultPlate: SpotPlate
  plates: readonly SpotPlate[]
  hues: readonly SpotHue[]
  slots: readonly SpotSlot[]
  states: readonly SpotState[]
  visualArchetypes: readonly SpotVisualArchetype[]
}

export const spotContract = {
  defaultComposition: 'orbit',
  compositions: spotCompositions,
  defaultAspect: 'square',
  aspects: spotAspects,
  defaultPlate: 'muted',
  plates: spotPlates,
  hues: spotHues,
  slots: spotSlots,
  states: spotStates,
  visualArchetypes: spotVisualArchetypes,
} satisfies SpotContract
