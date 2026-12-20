// Generated from the `contract` block of packages/design/components/inform-banner/component.json
// (through packages/ui-foundation/contracts/components/inform-banner.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The in-flow surface of @atom63/inform: a bordered row whose edge takes the severity's colour, info
// staying neutral.

export const informBannerSeverities = ['info', 'success', 'warning', 'error'] as const
export const informBannerSlots = ['inform-banner', 'inform-icon'] as const
export const informBannerVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type InformBannerSeverity = (typeof informBannerSeverities)[number]
export type InformBannerSlot = (typeof informBannerSlots)[number]
export type InformBannerVisualArchetype = (typeof informBannerVisualArchetypes)[number]

export interface InformBannerContract {
  defaultSeverity: InformBannerSeverity
  severities: readonly InformBannerSeverity[]
  slots: readonly InformBannerSlot[]
  visualArchetypes: readonly InformBannerVisualArchetype[]
}

export const informBannerContract = {
  defaultSeverity: 'info',
  severities: informBannerSeverities,
  slots: informBannerSlots,
  visualArchetypes: informBannerVisualArchetypes,
} satisfies InformBannerContract
