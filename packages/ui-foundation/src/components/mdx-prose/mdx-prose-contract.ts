// Generated from the `contract` block of packages/design/components/mdx-prose/component.json
// (through packages/ui-foundation/contracts/components/mdx-prose.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// MDX prose: the headings, body text, lists, quotes, code, tables and inline elements of an MDX
// article, and the flow spacing of its blocks.

export const mdxProseVariants = ['article', 'narrow', 'docs'] as const
export const mdxProseStates = ['hover', 'rest'] as const
export const mdxProseSlots = ['mdx'] as const
export const mdxProseVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxProseVariant = (typeof mdxProseVariants)[number]
export type MdxProseState = (typeof mdxProseStates)[number]
export type MdxProseSlot = (typeof mdxProseSlots)[number]
export type MdxProseVisualArchetype = (typeof mdxProseVisualArchetypes)[number]

export interface MdxProseContract {
  defaultVariant: MdxProseVariant
  variants: readonly MdxProseVariant[]
  states: readonly MdxProseState[]
  slots: readonly MdxProseSlot[]
  visualArchetypes: readonly MdxProseVisualArchetype[]
}

export const mdxProseContract = {
  defaultVariant: 'article',
  variants: mdxProseVariants,
  states: mdxProseStates,
  slots: mdxProseSlots,
  visualArchetypes: mdxProseVisualArchetypes,
} satisfies MdxProseContract
