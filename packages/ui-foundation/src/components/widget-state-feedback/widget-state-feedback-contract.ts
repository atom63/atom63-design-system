// Generated from the `contract` block of packages/design/components/widget-state-feedback/component.json
// (through packages/ui-foundation/contracts/components/widget-state-feedback.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A widget's loading, empty and error state, compact or large.

export const widgetStateFeedbackDensities = ['compact', 'large'] as const
export const widgetStateFeedbackKinds = ['loading', 'empty', 'error'] as const
export const widgetStateFeedbackSlots = ['widget-state-feedback', 'widget-state-actions'] as const
export const widgetStateFeedbackVisualArchetypes =
  [] as const satisfies readonly VisualArchetypeId[]

export type WidgetStateFeedbackDensity = (typeof widgetStateFeedbackDensities)[number]
export type WidgetStateFeedbackKind = (typeof widgetStateFeedbackKinds)[number]
export type WidgetStateFeedbackSlot = (typeof widgetStateFeedbackSlots)[number]
export type WidgetStateFeedbackVisualArchetype =
  (typeof widgetStateFeedbackVisualArchetypes)[number]

export interface WidgetStateFeedbackContract {
  defaultDensity: WidgetStateFeedbackDensity
  defaultKind: WidgetStateFeedbackKind
  densities: readonly WidgetStateFeedbackDensity[]
  kinds: readonly WidgetStateFeedbackKind[]
  slots: readonly WidgetStateFeedbackSlot[]
  visualArchetypes: readonly WidgetStateFeedbackVisualArchetype[]
}

export const widgetStateFeedbackContract = {
  defaultDensity: 'compact',
  defaultKind: 'loading',
  densities: widgetStateFeedbackDensities,
  kinds: widgetStateFeedbackKinds,
  slots: widgetStateFeedbackSlots,
  visualArchetypes: widgetStateFeedbackVisualArchetypes,
} satisfies WidgetStateFeedbackContract
