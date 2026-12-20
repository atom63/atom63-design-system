// Generated from the `contract` block of packages/design/components/widget-hosted-shell/component.json
// (through packages/ui-foundation/contracts/components/widget-hosted-shell.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The hosted widget shell: loading and error fallbacks and the crossfade layers.

export const widgetHostedShellSlots = [] as const
export const widgetHostedShellVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type WidgetHostedShellSlot = (typeof widgetHostedShellSlots)[number]
export type WidgetHostedShellVisualArchetype = (typeof widgetHostedShellVisualArchetypes)[number]

export interface WidgetHostedShellContract {
  slots: readonly WidgetHostedShellSlot[]
  visualArchetypes: readonly WidgetHostedShellVisualArchetype[]
}

export const widgetHostedShellContract = {
  slots: widgetHostedShellSlots,
  visualArchetypes: widgetHostedShellVisualArchetypes,
} satisfies WidgetHostedShellContract
