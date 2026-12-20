// Generated from the `contract` block of packages/design/components/mdx-image-compare/component.json
// (through packages/ui-foundation/contracts/components/mdx-image-compare.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX before-and-after picture comparison with a draggable handle and on-media labels.

export const mdxImageCompareOrientations = ['horizontal', 'vertical'] as const
export const mdxImageCompareStates = ['focus-visible', 'hover', 'pressed', 'rest'] as const
export const mdxImageCompareSlots = ['mdx-image-compare'] as const
export const mdxImageCompareVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxImageCompareOrientation = (typeof mdxImageCompareOrientations)[number]
export type MdxImageCompareState = (typeof mdxImageCompareStates)[number]
export type MdxImageCompareSlot = (typeof mdxImageCompareSlots)[number]
export type MdxImageCompareVisualArchetype = (typeof mdxImageCompareVisualArchetypes)[number]

export interface MdxImageCompareContract {
  defaultOrientation: MdxImageCompareOrientation
  orientations: readonly MdxImageCompareOrientation[]
  states: readonly MdxImageCompareState[]
  slots: readonly MdxImageCompareSlot[]
  visualArchetypes: readonly MdxImageCompareVisualArchetype[]
}

export const mdxImageCompareContract = {
  defaultOrientation: 'horizontal',
  orientations: mdxImageCompareOrientations,
  states: mdxImageCompareStates,
  slots: mdxImageCompareSlots,
  visualArchetypes: mdxImageCompareVisualArchetypes,
} satisfies MdxImageCompareContract
