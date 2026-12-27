// Generated from the `contract` block of packages/design/components/inform-corner-flyout/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The persistent corner surface of @atom63/ui-react/inform: a card on the overlay surface, stacked
// in one corner.

export const informCornerFlyoutSeverities = ['info', 'success', 'warning', 'error'] as const
export const informCornerFlyoutSlots = ['inform-icon', 'inform-thumbnail'] as const
export const informCornerFlyoutStates = ['rest', 'entered', 'leaving'] as const
export const informCornerFlyoutVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type InformCornerFlyoutSeverity = (typeof informCornerFlyoutSeverities)[number]
export type InformCornerFlyoutSlot = (typeof informCornerFlyoutSlots)[number]
export type InformCornerFlyoutState = (typeof informCornerFlyoutStates)[number]
export type InformCornerFlyoutVisualArchetype = (typeof informCornerFlyoutVisualArchetypes)[number]

export interface InformCornerFlyoutContract {
  defaultSeverity: InformCornerFlyoutSeverity
  severities: readonly InformCornerFlyoutSeverity[]
  slots: readonly InformCornerFlyoutSlot[]
  states: readonly InformCornerFlyoutState[]
  visualArchetypes: readonly InformCornerFlyoutVisualArchetype[]
}

export const informCornerFlyoutContract = {
  defaultSeverity: 'info',
  severities: informCornerFlyoutSeverities,
  slots: informCornerFlyoutSlots,
  states: informCornerFlyoutStates,
  visualArchetypes: informCornerFlyoutVisualArchetypes,
} satisfies InformCornerFlyoutContract
