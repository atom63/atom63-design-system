// Generated from the `contract` block of packages/design/components/mdx-technical-frame/component.json
// (through packages/ui-foundation/contracts/components/mdx-technical-frame.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX technical frame: a tray with a slim header row of controls over one panel.

export const mdxTechnicalFrameSlots = [] as const
export const mdxTechnicalFrameVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxTechnicalFrameSlot = (typeof mdxTechnicalFrameSlots)[number]
export type MdxTechnicalFrameVisualArchetype = (typeof mdxTechnicalFrameVisualArchetypes)[number]

export interface MdxTechnicalFrameContract {
  slots: readonly MdxTechnicalFrameSlot[]
  visualArchetypes: readonly MdxTechnicalFrameVisualArchetype[]
}

export const mdxTechnicalFrameContract = {
  slots: mdxTechnicalFrameSlots,
  visualArchetypes: mdxTechnicalFrameVisualArchetypes,
} satisfies MdxTechnicalFrameContract
