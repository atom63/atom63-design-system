// Generated from the `contract` block of packages/design/components/mdx-page-skeleton/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The loading state of an MDX page: Skeleton lines where the header, contents, sections and rail
// will be.

export const mdxPageSkeletonStates = ['rest'] as const
export const mdxPageSkeletonSlots = ['mdx-page-skeleton'] as const
export const mdxPageSkeletonVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxPageSkeletonState = (typeof mdxPageSkeletonStates)[number]
export type MdxPageSkeletonSlot = (typeof mdxPageSkeletonSlots)[number]
export type MdxPageSkeletonVisualArchetype = (typeof mdxPageSkeletonVisualArchetypes)[number]

export interface MdxPageSkeletonContract {
  states: readonly MdxPageSkeletonState[]
  slots: readonly MdxPageSkeletonSlot[]
  visualArchetypes: readonly MdxPageSkeletonVisualArchetype[]
}

export const mdxPageSkeletonContract = {
  states: mdxPageSkeletonStates,
  slots: mdxPageSkeletonSlots,
  visualArchetypes: mdxPageSkeletonVisualArchetypes,
} satisfies MdxPageSkeletonContract
