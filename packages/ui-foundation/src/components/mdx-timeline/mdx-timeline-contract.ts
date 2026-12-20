// Generated from the `contract` block of packages/design/components/mdx-timeline/component.json
// (through packages/ui-foundation/contracts/components/mdx-timeline.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX timeline: dated events down a spine, each a dot beside a title and its content.

export const mdxTimelineSlots = ['mdx-timeline-date', 'mdx-timeline-dot'] as const
export const mdxTimelineVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxTimelineSlot = (typeof mdxTimelineSlots)[number]
export type MdxTimelineVisualArchetype = (typeof mdxTimelineVisualArchetypes)[number]

export interface MdxTimelineContract {
  slots: readonly MdxTimelineSlot[]
  visualArchetypes: readonly MdxTimelineVisualArchetype[]
}

export const mdxTimelineContract = {
  slots: mdxTimelineSlots,
  visualArchetypes: mdxTimelineVisualArchetypes,
} satisfies MdxTimelineContract
