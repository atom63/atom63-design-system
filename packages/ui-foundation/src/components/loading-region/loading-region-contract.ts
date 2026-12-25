// Generated from the `contract` block of packages/design/components/loading-region/component.json
// (through packages/ui-foundation/contracts/components/loading-region.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const loadingRegionSlots = ['loading-region'] as const
export const loadingRegionStates = ['loading', 'ready'] as const
export const loadingRegionVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type LoadingRegionSlot = (typeof loadingRegionSlots)[number]
export type LoadingRegionState = (typeof loadingRegionStates)[number]
export type LoadingRegionVisualArchetype = (typeof loadingRegionVisualArchetypes)[number]

export interface LoadingRegionContract {
  slots: readonly LoadingRegionSlot[]
  states: readonly LoadingRegionState[]
  visualArchetypes: readonly LoadingRegionVisualArchetype[]
}

export const loadingRegionContract = {
  slots: loadingRegionSlots,
  states: loadingRegionStates,
  visualArchetypes: loadingRegionVisualArchetypes,
} satisfies LoadingRegionContract
