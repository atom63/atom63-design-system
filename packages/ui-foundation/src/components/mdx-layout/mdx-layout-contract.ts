// Generated from the `contract` block of packages/design/components/mdx-layout/component.json
// (through packages/ui-foundation/contracts/components/mdx-layout.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The MDX layout primitives: Stack and Grid gaps, the StatGrid columns, Bleed and the margin Aside.

export const mdxLayoutGaps = ['sm', 'md', 'lg'] as const
export const mdxLayoutStates = ['rest'] as const
export const mdxLayoutSlots = ['mdx-layout'] as const
export const mdxLayoutVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxLayoutGap = (typeof mdxLayoutGaps)[number]
export type MdxLayoutState = (typeof mdxLayoutStates)[number]
export type MdxLayoutSlot = (typeof mdxLayoutSlots)[number]
export type MdxLayoutVisualArchetype = (typeof mdxLayoutVisualArchetypes)[number]

export interface MdxLayoutContract {
  defaultGap: MdxLayoutGap
  gaps: readonly MdxLayoutGap[]
  states: readonly MdxLayoutState[]
  slots: readonly MdxLayoutSlot[]
  visualArchetypes: readonly MdxLayoutVisualArchetype[]
}

export const mdxLayoutContract = {
  defaultGap: 'md',
  gaps: mdxLayoutGaps,
  states: mdxLayoutStates,
  slots: mdxLayoutSlots,
  visualArchetypes: mdxLayoutVisualArchetypes,
} satisfies MdxLayoutContract
