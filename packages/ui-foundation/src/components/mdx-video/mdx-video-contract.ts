// Generated from the `contract` block of packages/design/components/mdx-video/component.json
// (through packages/ui-foundation/contracts/components/mdx-video.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX video: an MP4 in a framed 16:9 stage, captioned, with a pause toggle when it autoplays
// without controls.

export const mdxVideoSlots = ['mdx-video-stage'] as const
export const mdxVideoVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxVideoSlot = (typeof mdxVideoSlots)[number]
export type MdxVideoVisualArchetype = (typeof mdxVideoVisualArchetypes)[number]

export interface MdxVideoContract {
  slots: readonly MdxVideoSlot[]
  visualArchetypes: readonly MdxVideoVisualArchetype[]
}

export const mdxVideoContract = {
  slots: mdxVideoSlots,
  visualArchetypes: mdxVideoVisualArchetypes,
} satisfies MdxVideoContract
