// Generated from the `contract` block of packages/design/components/checkbox/component.json
// (through packages/ui-foundation/contracts/components/checkbox.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { A11yPatternBinding } from '../../a11y/types'
import type { VisualArchetypeId } from '../../visual-archetypes'

export const checkboxSizes = ['sm', 'md'] as const
export const checkboxIndicators = ['visible', 'hidden'] as const
export const checkboxStates = [
  'unchecked',
  'checked',
  'indeterminate',
  'focus-visible',
  'disabled',
  'invalid',
] as const
export const checkboxSlots = ['checkbox-group', 'checkbox', 'checkbox-indicator'] as const
export const checkboxVisualArchetypes = ['choice'] as const satisfies readonly VisualArchetypeId[]

export type CheckboxSize = (typeof checkboxSizes)[number]
export type CheckboxIndicator = (typeof checkboxIndicators)[number]
export type CheckboxState = (typeof checkboxStates)[number]
export type CheckboxSlot = (typeof checkboxSlots)[number]
export type CheckboxVisualArchetype = (typeof checkboxVisualArchetypes)[number]

export interface CheckboxContract {
  /** The WAI-ARIA APG pattern the component implements. */
  accessibility: A11yPatternBinding
  defaultSize: CheckboxSize
  defaultIndicator: CheckboxIndicator
  sizes: readonly CheckboxSize[]
  states: readonly CheckboxState[]
  slots: readonly CheckboxSlot[]
  visualArchetypes: readonly CheckboxVisualArchetype[]
  indicators: readonly CheckboxIndicator[]
}

export const checkboxContract = {
  accessibility: { pattern: 'checkbox' },
  defaultSize: 'md',
  defaultIndicator: 'visible',
  sizes: checkboxSizes,
  states: checkboxStates,
  slots: checkboxSlots,
  visualArchetypes: checkboxVisualArchetypes,
  indicators: checkboxIndicators,
} satisfies CheckboxContract
