// Generated from the `contract` block of packages/design/components/mdx-page-toc/component.json
// (through packages/ui-foundation/contracts/components/mdx-page-toc.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX page table of contents: the article’s headings as a rail, a floating panel, a menu or a
// list.

export const mdxPageTocLayouts = ['rail', 'list'] as const
export const mdxPageTocDepths = ['2', '3'] as const
export const mdxPageTocStates = ['current', 'focus-visible', 'hover', 'rest'] as const
export const mdxPageTocSlots = ['mdx-page-toc'] as const
export const mdxPageTocVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxPageTocLayout = (typeof mdxPageTocLayouts)[number]
export type MdxPageTocDepth = (typeof mdxPageTocDepths)[number]
export type MdxPageTocState = (typeof mdxPageTocStates)[number]
export type MdxPageTocSlot = (typeof mdxPageTocSlots)[number]
export type MdxPageTocVisualArchetype = (typeof mdxPageTocVisualArchetypes)[number]

export interface MdxPageTocContract {
  defaultLayout: MdxPageTocLayout
  defaultDepth: MdxPageTocDepth
  layouts: readonly MdxPageTocLayout[]
  depths: readonly MdxPageTocDepth[]
  states: readonly MdxPageTocState[]
  slots: readonly MdxPageTocSlot[]
  visualArchetypes: readonly MdxPageTocVisualArchetype[]
}

export const mdxPageTocContract = {
  defaultLayout: 'rail',
  defaultDepth: '2',
  layouts: mdxPageTocLayouts,
  depths: mdxPageTocDepths,
  states: mdxPageTocStates,
  slots: mdxPageTocSlots,
  visualArchetypes: mdxPageTocVisualArchetypes,
} satisfies MdxPageTocContract
