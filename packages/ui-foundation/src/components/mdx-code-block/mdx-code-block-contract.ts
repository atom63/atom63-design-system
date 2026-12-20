// Generated from the `contract` block of packages/design/components/mdx-code-block/component.json
// (through packages/ui-foundation/contracts/components/mdx-code-block.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX code block: highlighted, copyable code in an article frame or embedded flush in another
// surface.

export const mdxCodeBlockVariants = ['article', 'embedded'] as const
export const mdxCodeBlockStates = ['focus-visible', 'hover', 'rest'] as const
export const mdxCodeBlockSlots = ['mdx-code-block'] as const
export const mdxCodeBlockVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxCodeBlockVariant = (typeof mdxCodeBlockVariants)[number]
export type MdxCodeBlockState = (typeof mdxCodeBlockStates)[number]
export type MdxCodeBlockSlot = (typeof mdxCodeBlockSlots)[number]
export type MdxCodeBlockVisualArchetype = (typeof mdxCodeBlockVisualArchetypes)[number]

export interface MdxCodeBlockContract {
  defaultVariant: MdxCodeBlockVariant
  variants: readonly MdxCodeBlockVariant[]
  states: readonly MdxCodeBlockState[]
  slots: readonly MdxCodeBlockSlot[]
  visualArchetypes: readonly MdxCodeBlockVisualArchetype[]
}

export const mdxCodeBlockContract = {
  defaultVariant: 'article',
  variants: mdxCodeBlockVariants,
  states: mdxCodeBlockStates,
  slots: mdxCodeBlockSlots,
  visualArchetypes: mdxCodeBlockVisualArchetypes,
} satisfies MdxCodeBlockContract
