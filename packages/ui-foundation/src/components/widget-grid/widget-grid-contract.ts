// Generated from the `contract` block of packages/design/components/widget-grid/component.json
// (through packages/ui-foundation/contracts/components/widget-grid.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A fixed grid of square widget cells.

export const widgetGridSlots = ['widget-grid', 'widget-grid-tracks'] as const
export const widgetGridVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type WidgetGridSlot = (typeof widgetGridSlots)[number]
export type WidgetGridVisualArchetype = (typeof widgetGridVisualArchetypes)[number]

export interface WidgetGridContract {
  slots: readonly WidgetGridSlot[]
  visualArchetypes: readonly WidgetGridVisualArchetype[]
}

export const widgetGridContract = {
  slots: widgetGridSlots,
  visualArchetypes: widgetGridVisualArchetypes,
} satisfies WidgetGridContract
