// Generated from the `contract` block of packages/design/components/combobox/component.json
// (through packages/ui-foundation/contracts/components/combobox.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'
import { type InputVariant, inputVariants } from '../input/input-contract'

export const comboboxSizes = ['sm', 'md', 'lg'] as const
export const comboboxSlots = [
  'combobox-input-group',
  'combobox-input',
  'combobox-trigger',
  'combobox-icon',
  'combobox-clear',
  'combobox-chips',
  'combobox-chip',
  'combobox-chip-remove',
  'combobox-positioner',
  'combobox-surface',
  'combobox-popup',
  'combobox-list',
  'combobox-item',
  'combobox-item-indicator',
  'combobox-group',
  'combobox-group-label',
  'combobox-separator',
  'combobox-empty',
] as const
export const comboboxStates = [
  'closed',
  'open',
  'highlighted',
  'selected',
  'focus-visible',
  'hover',
  'disabled',
  'empty',
  'invalid',
] as const
export const comboboxVisualArchetypes = [
  'field',
  'trigger',
  'overlay',
  'menu',
] as const satisfies readonly VisualArchetypeId[]

export type ComboboxSize = (typeof comboboxSizes)[number]
export type ComboboxSlot = (typeof comboboxSlots)[number]
export type ComboboxState = (typeof comboboxStates)[number]
export type ComboboxVisualArchetype = (typeof comboboxVisualArchetypes)[number]

export interface ComboboxContract {
  defaultSize: ComboboxSize
  defaultVariant: InputVariant
  sizes: readonly ComboboxSize[]
  slots: readonly ComboboxSlot[]
  states: readonly ComboboxState[]
  variants: readonly InputVariant[]
  visualArchetypes: readonly ComboboxVisualArchetype[]
}

export const comboboxContract = {
  defaultSize: 'md',
  defaultVariant: 'default',
  sizes: comboboxSizes,
  slots: comboboxSlots,
  states: comboboxStates,
  variants: inputVariants,
  visualArchetypes: comboboxVisualArchetypes,
} satisfies ComboboxContract
