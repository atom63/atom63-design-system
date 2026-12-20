// Generated from the `contract` block of packages/design/components/widget-surface/component.json
// (through packages/ui-foundation/contracts/components/widget-surface.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A widget's themed tile: the rim shell and the card face, from the widget contract.

export const widgetSurfaceSlots = [] as const
export const widgetSurfaceVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type WidgetSurfaceSlot = (typeof widgetSurfaceSlots)[number]
export type WidgetSurfaceVisualArchetype = (typeof widgetSurfaceVisualArchetypes)[number]

export interface WidgetSurfaceContract {
  slots: readonly WidgetSurfaceSlot[]
  visualArchetypes: readonly WidgetSurfaceVisualArchetype[]
}

export const widgetSurfaceContract = {
  slots: widgetSurfaceSlots,
  visualArchetypes: widgetSurfaceVisualArchetypes,
} satisfies WidgetSurfaceContract
