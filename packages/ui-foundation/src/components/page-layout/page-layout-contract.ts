// Generated from the `contract` block of packages/design/components/page-layout/component.json
// (through packages/ui-foundation/contracts/components/page-layout.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The page layout primitives: Page insets, Container gap and padding, the max-width frames, Section
// spacing and ReaderLayout.

export const pageLayoutGaps = ['0', '2', '4', '6', '8', '10', '12'] as const
export const pageLayoutPaddings = ['all', 'x', 'none'] as const
export const pageLayoutSpacings = ['tight', 'default', 'loose', 'generous', 'spacious'] as const
export const pageLayoutTops = ['flush', 'spaced'] as const
export const pageLayoutSectionGaps = ['on', 'off'] as const
export const pageLayoutSlots = [
  'page',
  'container',
  'section',
  'reader-layout',
  'reader-layout-content',
  'reader-layout-aside',
] as const
export const pageLayoutVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type PageLayoutGap = (typeof pageLayoutGaps)[number]
export type PageLayoutPadding = (typeof pageLayoutPaddings)[number]
export type PageLayoutSpacing = (typeof pageLayoutSpacings)[number]
export type PageLayoutTop = (typeof pageLayoutTops)[number]
export type PageLayoutSectionGap = (typeof pageLayoutSectionGaps)[number]
export type PageLayoutSlot = (typeof pageLayoutSlots)[number]
export type PageLayoutVisualArchetype = (typeof pageLayoutVisualArchetypes)[number]

export interface PageLayoutContract {
  defaultGap: PageLayoutGap
  defaultPadding: PageLayoutPadding
  defaultSpacing: PageLayoutSpacing
  defaultTop: PageLayoutTop
  defaultSectionGap: PageLayoutSectionGap
  gaps: readonly PageLayoutGap[]
  paddings: readonly PageLayoutPadding[]
  spacings: readonly PageLayoutSpacing[]
  tops: readonly PageLayoutTop[]
  sectionGaps: readonly PageLayoutSectionGap[]
  slots: readonly PageLayoutSlot[]
  visualArchetypes: readonly PageLayoutVisualArchetype[]
}

export const pageLayoutContract = {
  defaultGap: '8',
  defaultPadding: 'all',
  defaultSpacing: 'default',
  defaultTop: 'flush',
  defaultSectionGap: 'on',
  gaps: pageLayoutGaps,
  paddings: pageLayoutPaddings,
  spacings: pageLayoutSpacings,
  tops: pageLayoutTops,
  sectionGaps: pageLayoutSectionGaps,
  slots: pageLayoutSlots,
  visualArchetypes: pageLayoutVisualArchetypes,
} satisfies PageLayoutContract
