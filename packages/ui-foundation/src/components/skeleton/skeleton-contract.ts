// Generated from the `contract` block of packages/design/components/skeleton/component.json
// (through packages/ui-foundation/contracts/components/skeleton.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const skeletonShapes = ['block', 'text', 'circle'] as const
export const skeletonStates = ['loading', 'reduced-motion'] as const
export const skeletonSlots = ['skeleton'] as const
export const skeletonVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type SkeletonShape = (typeof skeletonShapes)[number]
export type SkeletonState = (typeof skeletonStates)[number]
export type SkeletonSlot = (typeof skeletonSlots)[number]
export type SkeletonVisualArchetype = (typeof skeletonVisualArchetypes)[number]

export interface SkeletonContract {
  defaultShape: SkeletonShape
  shapes: readonly SkeletonShape[]
  slots: readonly SkeletonSlot[]
  states: readonly SkeletonState[]
  visualArchetypes: readonly SkeletonVisualArchetype[]
}

export const skeletonContract = {
  defaultShape: 'block',
  shapes: skeletonShapes,
  slots: skeletonSlots,
  states: skeletonStates,
  visualArchetypes: skeletonVisualArchetypes,
} satisfies SkeletonContract
