// Generated from the `contract` block of packages/design/components/page-skeleton/component.json
// (through packages/ui-foundation/contracts/components/page-skeleton.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The loading state of a listing page: Skeleton blocks where the header, the filters and the items
// will be.

export const pageSkeletonStates = ['rest'] as const
export const pageSkeletonSlots = ['page-skeleton'] as const
export const pageSkeletonVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type PageSkeletonState = (typeof pageSkeletonStates)[number]
export type PageSkeletonSlot = (typeof pageSkeletonSlots)[number]
export type PageSkeletonVisualArchetype = (typeof pageSkeletonVisualArchetypes)[number]

export interface PageSkeletonContract {
  states: readonly PageSkeletonState[]
  slots: readonly PageSkeletonSlot[]
  visualArchetypes: readonly PageSkeletonVisualArchetype[]
}

export const pageSkeletonContract = {
  states: pageSkeletonStates,
  slots: pageSkeletonSlots,
  visualArchetypes: pageSkeletonVisualArchetypes,
} satisfies PageSkeletonContract
