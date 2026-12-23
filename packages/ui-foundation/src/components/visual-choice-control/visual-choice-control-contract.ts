// Generated from the `contract` block of packages/design/components/visual-choice-control/component.json
// (through packages/ui-foundation/contracts/components/visual-choice-control.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A tray of toggle cards that each preview their choice, with a raised plate behind the chosen one.

export const visualChoiceControlSlots = [
  'visual-choice-control',
  'visual-choice-option',
  'visual-choice-plate',
] as const
export const visualChoiceControlStates = [
  'selected',
  'focus-visible',
  'pressed',
  'hover',
  'rest',
] as const
export const visualChoiceControlVisualArchetypes =
  [] as const satisfies readonly VisualArchetypeId[]

export type VisualChoiceControlSlot = (typeof visualChoiceControlSlots)[number]
export type VisualChoiceControlState = (typeof visualChoiceControlStates)[number]
export type VisualChoiceControlVisualArchetype =
  (typeof visualChoiceControlVisualArchetypes)[number]

export interface VisualChoiceControlContract {
  slots: readonly VisualChoiceControlSlot[]
  states: readonly VisualChoiceControlState[]
  visualArchetypes: readonly VisualChoiceControlVisualArchetype[]
}

export const visualChoiceControlContract = {
  slots: visualChoiceControlSlots,
  states: visualChoiceControlStates,
  visualArchetypes: visualChoiceControlVisualArchetypes,
} satisfies VisualChoiceControlContract
