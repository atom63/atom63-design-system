// Generated from the `contract` block of packages/design/components/widget-image/component.json
// (through packages/ui-foundation/contracts/components/widget-image.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A widget's picture at a fixed aspect ratio, with an empty state.

export const widgetImageSlots = ['widget-image'] as const
export const widgetImageVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type WidgetImageSlot = (typeof widgetImageSlots)[number]
export type WidgetImageVisualArchetype = (typeof widgetImageVisualArchetypes)[number]

export interface WidgetImageContract {
  slots: readonly WidgetImageSlot[]
  visualArchetypes: readonly WidgetImageVisualArchetype[]
}

export const widgetImageContract = {
  slots: widgetImageSlots,
  visualArchetypes: widgetImageVisualArchetypes,
} satisfies WidgetImageContract
