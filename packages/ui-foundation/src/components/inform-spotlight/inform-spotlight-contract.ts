// Generated from the `contract` block of packages/design/components/inform-spotlight/component.json
// (through packages/ui-foundation/contracts/components/inform-spotlight.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The guiding surface of @atom63/inform: a cutout in the scrim over an anchor and a bubble beside
// it.

export const informSpotlightSeverities = ['info', 'success', 'warning', 'error'] as const
export const informSpotlightSlots = ['inform-icon'] as const
export const informSpotlightStates = ['rest', 'focus-visible'] as const
export const informSpotlightVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type InformSpotlightSeverity = (typeof informSpotlightSeverities)[number]
export type InformSpotlightSlot = (typeof informSpotlightSlots)[number]
export type InformSpotlightState = (typeof informSpotlightStates)[number]
export type InformSpotlightVisualArchetype = (typeof informSpotlightVisualArchetypes)[number]

export interface InformSpotlightContract {
  defaultSeverity: InformSpotlightSeverity
  severities: readonly InformSpotlightSeverity[]
  slots: readonly InformSpotlightSlot[]
  states: readonly InformSpotlightState[]
  visualArchetypes: readonly InformSpotlightVisualArchetype[]
}

export const informSpotlightContract = {
  defaultSeverity: 'info',
  severities: informSpotlightSeverities,
  slots: informSpotlightSlots,
  states: informSpotlightStates,
  visualArchetypes: informSpotlightVisualArchetypes,
} satisfies InformSpotlightContract
