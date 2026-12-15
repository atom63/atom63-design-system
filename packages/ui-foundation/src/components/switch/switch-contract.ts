// Generated from the `contract` block of packages/design/components/switch/component.json
// (through packages/ui-foundation/contracts/components/switch.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { A11yPatternBinding } from '../../a11y/types'
import type { VisualArchetypeId } from '../../visual-archetypes'
import { type SelectionTokenSlot, selectionTokenSlots } from '../selection/selection-contract'

export const switchSizes = ['sm', 'md'] as const
export const switchStates = ['off', 'on', 'hover', 'pressed', 'focus-visible', 'disabled'] as const
export const switchSlots = ['switch', 'switch-thumb'] as const
export const switchVisualArchetypes = ['choice'] as const satisfies readonly VisualArchetypeId[]

export type SwitchSize = (typeof switchSizes)[number]
export type SwitchState = (typeof switchStates)[number]
export type SwitchSlot = (typeof switchSlots)[number]
export type SwitchVisualArchetype = (typeof switchVisualArchetypes)[number]

export interface SwitchContract {
  /** The WAI-ARIA APG pattern the component implements. */
  accessibility: A11yPatternBinding
  defaultSize: SwitchSize
  sizes: readonly SwitchSize[]
  slots: readonly SwitchSlot[]
  states: readonly SwitchState[]
  tokenSlots: readonly SelectionTokenSlot[]
  visualArchetypes: readonly SwitchVisualArchetype[]
}

export const switchContract = {
  accessibility: { pattern: 'switch' },
  defaultSize: 'md',
  sizes: switchSizes,
  slots: switchSlots,
  states: switchStates,
  tokenSlots: selectionTokenSlots,
  visualArchetypes: switchVisualArchetypes,
} satisfies SwitchContract
