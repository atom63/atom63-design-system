// Generated from the `contract` block of packages/design/components/widget-text/component.json
// (through packages/ui-foundation/contracts/components/widget-text.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A widget's text on the widget type ramp, in the widget foreground or muted.

export const widgetTextTones = ['neutral', 'muted'] as const
export const widgetTextSlots = ['widget-text'] as const
export const widgetTextVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type WidgetTextTone = (typeof widgetTextTones)[number]
export type WidgetTextSlot = (typeof widgetTextSlots)[number]
export type WidgetTextVisualArchetype = (typeof widgetTextVisualArchetypes)[number]

export interface WidgetTextContract {
  defaultTone: WidgetTextTone
  tones: readonly WidgetTextTone[]
  slots: readonly WidgetTextSlot[]
  visualArchetypes: readonly WidgetTextVisualArchetype[]
}

export const widgetTextContract = {
  defaultTone: 'neutral',
  tones: widgetTextTones,
  slots: widgetTextSlots,
  visualArchetypes: widgetTextVisualArchetypes,
} satisfies WidgetTextContract
