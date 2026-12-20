// Generated from the `contract` block of packages/design/components/mdx-color-swatch/component.json
// (through packages/ui-foundation/contracts/components/mdx-color-swatch.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX colour swatch: a chip painted from a CSS variable over a transparency checker, with its
// name and variable.

export const mdxColorSwatchSlots = ['mdx-color-swatch'] as const
export const mdxColorSwatchVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxColorSwatchSlot = (typeof mdxColorSwatchSlots)[number]
export type MdxColorSwatchVisualArchetype = (typeof mdxColorSwatchVisualArchetypes)[number]

export interface MdxColorSwatchContract {
  slots: readonly MdxColorSwatchSlot[]
  visualArchetypes: readonly MdxColorSwatchVisualArchetype[]
}

export const mdxColorSwatchContract = {
  slots: mdxColorSwatchSlots,
  visualArchetypes: mdxColorSwatchVisualArchetypes,
} satisfies MdxColorSwatchContract
