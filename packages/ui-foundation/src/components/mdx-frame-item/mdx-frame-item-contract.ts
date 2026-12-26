// Generated from the `contract` block of packages/design/components/mdx-frame-item/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX frame item: a toned panel with a marker, an optional eyebrow, a title and a body.

export const mdxFrameItemTones = ['neutral', 'negative', 'positive', 'warning'] as const
export const mdxFrameItemStates = ['hover', 'rest'] as const
export const mdxFrameItemSlots = [
  'mdx-frame-item-heading',
  'mdx-frame-item-title',
  'mdx-frame-item-body',
] as const
export const mdxFrameItemVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxFrameItemTone = (typeof mdxFrameItemTones)[number]
export type MdxFrameItemState = (typeof mdxFrameItemStates)[number]
export type MdxFrameItemSlot = (typeof mdxFrameItemSlots)[number]
export type MdxFrameItemVisualArchetype = (typeof mdxFrameItemVisualArchetypes)[number]

export interface MdxFrameItemContract {
  defaultTone: MdxFrameItemTone
  tones: readonly MdxFrameItemTone[]
  states: readonly MdxFrameItemState[]
  slots: readonly MdxFrameItemSlot[]
  visualArchetypes: readonly MdxFrameItemVisualArchetype[]
}

export const mdxFrameItemContract = {
  defaultTone: 'neutral',
  tones: mdxFrameItemTones,
  states: mdxFrameItemStates,
  slots: mdxFrameItemSlots,
  visualArchetypes: mdxFrameItemVisualArchetypes,
} satisfies MdxFrameItemContract
