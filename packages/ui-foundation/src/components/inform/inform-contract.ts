// Generated from the `contract` block of packages/design/components/inform/component.json
// (through packages/ui-foundation/contracts/components/inform.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The parts every @atom63/inform surface shares, and the tone its title takes from the surface's
// severity.

export const informSeverities = ['info', 'success', 'warning', 'error'] as const
export const informSlots = ['inform-icon', 'inform-thumbnail', 'inform-media'] as const
export const informStates = ['rest', 'hover', 'focus-visible'] as const
export const informVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type InformSeverity = (typeof informSeverities)[number]
export type InformSlot = (typeof informSlots)[number]
export type InformState = (typeof informStates)[number]
export type InformVisualArchetype = (typeof informVisualArchetypes)[number]

export interface InformContract {
  defaultSeverity: InformSeverity
  severities: readonly InformSeverity[]
  slots: readonly InformSlot[]
  states: readonly InformState[]
  visualArchetypes: readonly InformVisualArchetype[]
}

export const informContract = {
  defaultSeverity: 'info',
  severities: informSeverities,
  slots: informSlots,
  states: informStates,
  visualArchetypes: informVisualArchetypes,
} satisfies InformContract
