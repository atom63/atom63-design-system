// Generated from the `contract` block of packages/design/components/search-field/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'
import { type InputVariant, inputVariants } from '../input/input-contract'

export const searchFieldStates = ['empty', 'query', 'focus-visible', 'disabled'] as const
export const searchFieldSlots = [
  'search-field',
  'search-field-icon',
  'input',
  'search-field-clear',
  'search-field-end',
] as const
export const searchFieldVisualArchetypes = [
  'field',
  'action',
] as const satisfies readonly VisualArchetypeId[]

export type SearchFieldState = (typeof searchFieldStates)[number]
export type SearchFieldSlot = (typeof searchFieldSlots)[number]
export type SearchFieldVisualArchetype = (typeof searchFieldVisualArchetypes)[number]

export interface SearchFieldContract {
  defaultVariant: InputVariant
  slots: readonly SearchFieldSlot[]
  states: readonly SearchFieldState[]
  variants: readonly InputVariant[]
  visualArchetypes: readonly SearchFieldVisualArchetype[]
}

export const searchFieldContract = {
  defaultVariant: 'default',
  slots: searchFieldSlots,
  states: searchFieldStates,
  variants: inputVariants,
  visualArchetypes: searchFieldVisualArchetypes,
} satisfies SearchFieldContract
