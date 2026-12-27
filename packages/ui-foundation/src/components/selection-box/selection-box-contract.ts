// Generated from the `contract` block of packages/design/components/selection-box/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The box dragged around items, of @atom63/ui-react/desktop.

export const selectionBoxSlots = ['selection-box'] as const
export const selectionBoxStates = ['dragging'] as const
export const selectionBoxVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type SelectionBoxSlot = (typeof selectionBoxSlots)[number]
export type SelectionBoxState = (typeof selectionBoxStates)[number]
export type SelectionBoxVisualArchetype = (typeof selectionBoxVisualArchetypes)[number]

export interface SelectionBoxContract {
  slots: readonly SelectionBoxSlot[]
  states: readonly SelectionBoxState[]
  visualArchetypes: readonly SelectionBoxVisualArchetype[]
}

export const selectionBoxContract = {
  slots: selectionBoxSlots,
  states: selectionBoxStates,
  visualArchetypes: selectionBoxVisualArchetypes,
} satisfies SelectionBoxContract
