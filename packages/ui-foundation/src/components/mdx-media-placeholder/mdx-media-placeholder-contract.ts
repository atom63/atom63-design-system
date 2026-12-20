// Generated from the `contract` block of packages/design/components/mdx-media-placeholder/component.json
// (through packages/ui-foundation/contracts/components/mdx-media-placeholder.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX media placeholder: a dashed frame at the aspect ratio of media to come, with its kind and a
// label.

export const mdxMediaPlaceholderSlots = ['mdx-media-placeholder'] as const
export const mdxMediaPlaceholderVisualArchetypes =
  [] as const satisfies readonly VisualArchetypeId[]

export type MdxMediaPlaceholderSlot = (typeof mdxMediaPlaceholderSlots)[number]
export type MdxMediaPlaceholderVisualArchetype =
  (typeof mdxMediaPlaceholderVisualArchetypes)[number]

export interface MdxMediaPlaceholderContract {
  slots: readonly MdxMediaPlaceholderSlot[]
  visualArchetypes: readonly MdxMediaPlaceholderVisualArchetype[]
}

export const mdxMediaPlaceholderContract = {
  slots: mdxMediaPlaceholderSlots,
  visualArchetypes: mdxMediaPlaceholderVisualArchetypes,
} satisfies MdxMediaPlaceholderContract
