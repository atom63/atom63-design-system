// Generated from the `contract` block of packages/design/components/mdx-callout/component.json
// (through packages/ui-foundation/contracts/components/mdx-callout.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX callout: a note boxed in the colour of its tone, with an optional icon, title, body and
// actions.

export const mdxCalloutTones = ['info', 'warning', 'error', 'success'] as const
export const mdxCalloutSlots = ['icon', 'title', 'body', 'actions'] as const
export const mdxCalloutVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxCalloutTone = (typeof mdxCalloutTones)[number]
export type MdxCalloutSlot = (typeof mdxCalloutSlots)[number]
export type MdxCalloutVisualArchetype = (typeof mdxCalloutVisualArchetypes)[number]

export interface MdxCalloutContract {
  defaultTone: MdxCalloutTone
  tones: readonly MdxCalloutTone[]
  slots: readonly MdxCalloutSlot[]
  visualArchetypes: readonly MdxCalloutVisualArchetype[]
}

export const mdxCalloutContract = {
  defaultTone: 'info',
  tones: mdxCalloutTones,
  slots: mdxCalloutSlots,
  visualArchetypes: mdxCalloutVisualArchetypes,
} satisfies MdxCalloutContract
