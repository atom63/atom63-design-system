// Generated from the `contract` block of packages/design/components/widget-card/component.json
// (through packages/ui-foundation/contracts/components/widget-card.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A widget tile's anatomy: header, quiet title and content, spaced for the footprint.

export const widgetCardSizes = ['small', 'medium', 'large'] as const
export const widgetCardSlots = ['widget-card', 'widget-card-header', 'widget-card-title'] as const
export const widgetCardVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type WidgetCardSize = (typeof widgetCardSizes)[number]
export type WidgetCardSlot = (typeof widgetCardSlots)[number]
export type WidgetCardVisualArchetype = (typeof widgetCardVisualArchetypes)[number]

export interface WidgetCardContract {
  defaultSize: WidgetCardSize
  sizes: readonly WidgetCardSize[]
  slots: readonly WidgetCardSlot[]
  visualArchetypes: readonly WidgetCardVisualArchetype[]
}

export const widgetCardContract = {
  defaultSize: 'medium',
  sizes: widgetCardSizes,
  slots: widgetCardSlots,
  visualArchetypes: widgetCardVisualArchetypes,
} satisfies WidgetCardContract
