// Generated from the `contract` block of packages/design/components/mdx-frame/component.json
// (through packages/ui-foundation/contracts/components/mdx-frame.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX frame: a tray with an optional header and footer around its panels.

export const mdxFrameSlots = [] as const
export const mdxFrameVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxFrameSlot = (typeof mdxFrameSlots)[number]
export type MdxFrameVisualArchetype = (typeof mdxFrameVisualArchetypes)[number]

export interface MdxFrameContract {
  slots: readonly MdxFrameSlot[]
  visualArchetypes: readonly MdxFrameVisualArchetype[]
}

export const mdxFrameContract = {
  slots: mdxFrameSlots,
  visualArchetypes: mdxFrameVisualArchetypes,
} satisfies MdxFrameContract
