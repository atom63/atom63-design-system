// Generated from the `contract` block of packages/design/components/mdx-page-meta/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX page header: an eyebrow and meta row, the page title and a description.

export const mdxPageMetaSlots = ['mdx-page-meta'] as const
export const mdxPageMetaVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxPageMetaSlot = (typeof mdxPageMetaSlots)[number]
export type MdxPageMetaVisualArchetype = (typeof mdxPageMetaVisualArchetypes)[number]

export interface MdxPageMetaContract {
  slots: readonly MdxPageMetaSlot[]
  visualArchetypes: readonly MdxPageMetaVisualArchetype[]
}

export const mdxPageMetaContract = {
  slots: mdxPageMetaSlots,
  visualArchetypes: mdxPageMetaVisualArchetypes,
} satisfies MdxPageMetaContract
