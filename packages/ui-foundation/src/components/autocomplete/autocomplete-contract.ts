// Generated from the `contract` block of packages/design/components/autocomplete/component.json
// (through packages/ui-foundation/contracts/components/autocomplete.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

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

/** Earlier names of AutocompleteSize values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const autocompleteSizeAliases = { default: 'md' } as const satisfies Record<
  string,
  AutocompleteSize
>

/** @deprecated An earlier name of a value of AutocompleteSize; use the value autocompleteSizeAliases maps it to. */
export type AutocompleteSizeAlias = keyof typeof autocompleteSizeAliases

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
