// Generated from the `contract` block of packages/design/components/spinner/component.json
// (through packages/ui-foundation/contracts/components/spinner.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const spinnerStates = ['loading', 'reduced-motion'] as const
export const spinnerSlots = ['spinner'] as const
export const spinnerVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type SpinnerState = (typeof spinnerStates)[number]
export type SpinnerSlot = (typeof spinnerSlots)[number]
export type SpinnerVisualArchetype = (typeof spinnerVisualArchetypes)[number]

export interface SpinnerContract {
  states: readonly SpinnerState[]
  slots: readonly SpinnerSlot[]
  visualArchetypes: readonly SpinnerVisualArchetype[]
}

export const spinnerContract = {
  states: spinnerStates,
  slots: spinnerSlots,
  visualArchetypes: spinnerVisualArchetypes,
} satisfies SpinnerContract
