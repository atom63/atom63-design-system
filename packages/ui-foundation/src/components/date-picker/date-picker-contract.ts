// Generated from the `contract` block of packages/design/components/date-picker/component.json
// (through packages/ui-foundation/contracts/components/date-picker.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const datePickerSizes = ['sm', 'md', 'lg'] as const
export const datePickerModes = ['single', 'range'] as const
export const datePickerSlots = [
  'date-picker-trigger',
  'date-picker-value',
  'date-picker-icon',
  'date-picker-popup',
  'date-picker-calendar',
] as const
export const datePickerStates = [
  'closed',
  'placeholder',
  'open',
  'hover',
  'focus-visible',
  'disabled',
  'invalid',
] as const
export const datePickerVisualArchetypes = [
  'field',
  'trigger',
  'overlay',
] as const satisfies readonly VisualArchetypeId[]

export type DatePickerSize = (typeof datePickerSizes)[number]
export type DatePickerMode = (typeof datePickerModes)[number]
export type DatePickerSlot = (typeof datePickerSlots)[number]
export type DatePickerState = (typeof datePickerStates)[number]
export type DatePickerVisualArchetype = (typeof datePickerVisualArchetypes)[number]

export interface DatePickerContract {
  defaultSize: DatePickerSize
  defaultMode: DatePickerMode
  sizes: readonly DatePickerSize[]
  modes: readonly DatePickerMode[]
  slots: readonly DatePickerSlot[]
  states: readonly DatePickerState[]
  visualArchetypes: readonly DatePickerVisualArchetype[]
}

export const datePickerContract = {
  defaultSize: 'md',
  defaultMode: 'single',
  sizes: datePickerSizes,
  modes: datePickerModes,
  slots: datePickerSlots,
  states: datePickerStates,
  visualArchetypes: datePickerVisualArchetypes,
} satisfies DatePickerContract
