// Generated from the `contract` block of packages/design/components/autocomplete/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'
import { type InputVariant, inputVariants } from '../input/input-contract'

export const autocompleteSizes = ['sm', 'md', 'lg'] as const
export const autocompleteSlots = [
  'autocomplete-input-group',
  'autocomplete-start-addon',
  'autocomplete-input',
  'autocomplete-trigger',
  'autocomplete-icon',
  'autocomplete-clear',
  'autocomplete-positioner',
  'autocomplete-surface',
  'autocomplete-popup',
  'autocomplete-list',
  'autocomplete-item',
  'autocomplete-separator',
  'autocomplete-group',
  'autocomplete-group-label',
  'autocomplete-empty',
  'autocomplete-row',
  'autocomplete-value',
  'autocomplete-status',
  'autocomplete-collection',
] as const
export const autocompleteStates = [
  'closed',
  'open',
  'highlighted',
  'hover',
  'focus-visible',
  'disabled',
  'empty',
  'loading',
  'invalid',
] as const
export const autocompleteVisualArchetypes = [
  'field',
  'trigger',
  'overlay',
  'menu',
] as const satisfies readonly VisualArchetypeId[]

export type AutocompleteSize = (typeof autocompleteSizes)[number]
export type AutocompleteSlot = (typeof autocompleteSlots)[number]
export type AutocompleteState = (typeof autocompleteStates)[number]
export type AutocompleteVisualArchetype = (typeof autocompleteVisualArchetypes)[number]

export interface AutocompleteContract {
  defaultSize: AutocompleteSize
  defaultVariant: InputVariant
  sizes: readonly AutocompleteSize[]
  slots: readonly AutocompleteSlot[]
  states: readonly AutocompleteState[]
  variants: readonly InputVariant[]
  visualArchetypes: readonly AutocompleteVisualArchetype[]
}

export const autocompleteContract = {
  defaultSize: 'md',
  defaultVariant: 'default',
  sizes: autocompleteSizes,
  slots: autocompleteSlots,
  states: autocompleteStates,
  variants: inputVariants,
  visualArchetypes: autocompleteVisualArchetypes,
} satisfies AutocompleteContract
