// Generated from the `contract` block of packages/design/components/meter/component.json
// (through packages/ui-foundation/contracts/components/meter.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const meterStates = ['measured'] as const
export const meterTones = ['accent', 'neutral'] as const
export const meterValueTones = ['neutral', 'muted'] as const
export const meterSlots = [
  'meter',
  'meter-label',
  'meter-track',
  'meter-indicator',
  'meter-value',
] as const
export const meterVisualArchetypes = ['range'] as const satisfies readonly VisualArchetypeId[]

export type MeterState = (typeof meterStates)[number]
export type MeterTone = (typeof meterTones)[number]
export type MeterValueTone = (typeof meterValueTones)[number]
export type MeterSlot = (typeof meterSlots)[number]
export type MeterVisualArchetype = (typeof meterVisualArchetypes)[number]

export interface MeterContract {
  slots: readonly MeterSlot[]
  defaultTone: MeterTone
  defaultValueTone: MeterValueTone
  states: readonly MeterState[]
  visualArchetypes: readonly MeterVisualArchetype[]
  tones: readonly MeterTone[]
  valueTones: readonly MeterValueTone[]
}

export const meterContract = {
  slots: meterSlots,
  defaultTone: 'neutral',
  defaultValueTone: 'neutral',
  states: meterStates,
  visualArchetypes: meterVisualArchetypes,
  tones: meterTones,
  valueTones: meterValueTones,
} satisfies MeterContract
