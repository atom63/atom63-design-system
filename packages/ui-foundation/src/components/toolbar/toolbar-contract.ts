// Generated from the `contract` block of packages/design/components/toolbar/component.json
// (through packages/ui-foundation/contracts/components/toolbar.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const toolbarOrientations = ['horizontal', 'vertical'] as const
export const toolbarSlots = [
  'toolbar',
  'toolbar-group',
  'toolbar-separator',
  'toolbar-button',
] as const
export const toolbarStates = ['rest', 'focus-visible', 'disabled'] as const
export const toolbarVisualArchetypes = ['action'] as const satisfies readonly VisualArchetypeId[]

export type ToolbarOrientation = (typeof toolbarOrientations)[number]
export type ToolbarSlot = (typeof toolbarSlots)[number]
export type ToolbarState = (typeof toolbarStates)[number]
export type ToolbarVisualArchetype = (typeof toolbarVisualArchetypes)[number]

export interface ToolbarContract {
  defaultOrientation: ToolbarOrientation
  orientations: readonly ToolbarOrientation[]
  slots: readonly ToolbarSlot[]
  states: readonly ToolbarState[]
  visualArchetypes: readonly ToolbarVisualArchetype[]
}

export const toolbarContract = {
  defaultOrientation: 'horizontal',
  orientations: toolbarOrientations,
  slots: toolbarSlots,
  states: toolbarStates,
  visualArchetypes: toolbarVisualArchetypes,
} satisfies ToolbarContract
