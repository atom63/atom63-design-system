// Generated from the `contract` block of packages/design/components/number-field/component.json
// (through packages/ui-foundation/contracts/components/number-field.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const numberFieldSizes = ['sm', 'md'] as const
export const numberFieldSlots = ['number-field'] as const
export const numberFieldStates = ['rest'] as const
export const numberFieldVisualArchetypes = ['field'] as const satisfies readonly VisualArchetypeId[]

export type NumberFieldSize = (typeof numberFieldSizes)[number]
export type NumberFieldSlot = (typeof numberFieldSlots)[number]
export type NumberFieldState = (typeof numberFieldStates)[number]
export type NumberFieldVisualArchetype = (typeof numberFieldVisualArchetypes)[number]

export interface NumberFieldContract {
  defaultSize: NumberFieldSize
  sizes: readonly NumberFieldSize[]
  slots: readonly NumberFieldSlot[]
  states: readonly NumberFieldState[]
  visualArchetypes: readonly NumberFieldVisualArchetype[]
}

export const numberFieldContract = {
  defaultSize: 'md',
  sizes: numberFieldSizes,
  slots: numberFieldSlots,
  states: numberFieldStates,
  visualArchetypes: numberFieldVisualArchetypes,
} satisfies NumberFieldContract
