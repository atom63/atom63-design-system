// Generated from the `contract` block of packages/design/components/mdx-resource-list/component.json
// (through packages/ui-foundation/contracts/components/mdx-resource-list.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX resource list: external links in compact rows, each a favicon, a name, a note and the
// domain.

export const mdxResourceListStates = ['rest', 'hover', 'focus-visible'] as const
export const mdxResourceListSlots = ['mdx-resource-list-row'] as const
export const mdxResourceListVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxResourceListState = (typeof mdxResourceListStates)[number]
export type MdxResourceListSlot = (typeof mdxResourceListSlots)[number]
export type MdxResourceListVisualArchetype = (typeof mdxResourceListVisualArchetypes)[number]

export interface MdxResourceListContract {
  states: readonly MdxResourceListState[]
  slots: readonly MdxResourceListSlot[]
  visualArchetypes: readonly MdxResourceListVisualArchetype[]
}

export const mdxResourceListContract = {
  states: mdxResourceListStates,
  slots: mdxResourceListSlots,
  visualArchetypes: mdxResourceListVisualArchetypes,
} satisfies MdxResourceListContract
