// Generated from the `contract` block of packages/design/components/page-title/component.json
// (through packages/ui-foundation/contracts/components/page-title.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The title of a screen, drawn the way a phone navigation bar draws it: a bar with an optional back
// link at the start and actions at the end, and under it a large title (the page's h1) with an
// optional meta line. When the large title scrolls under the bar, the bar collapses: it shows the
// title in a compact size and draws its edge. display inline keeps only the bar, with the title in
// it. The bar sticks to the top of the scrolling area and starts below the top safe-area inset when
// nothing sits above it.

export const pageTitleDisplays = ['large', 'inline'] as const
export const pageTitleSlots = [
  'page-title',
  'page-title-bar',
  'page-title-leading',
  'page-title-bar-title',
  'page-title-trailing',
  'page-title-large',
  'page-title-heading',
  'page-title-meta',
  'page-title-back',
] as const
export const pageTitleStates = ['rest', 'collapsed'] as const
export const pageTitleVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]

export type PageTitleDisplay = (typeof pageTitleDisplays)[number]
export type PageTitleSlot = (typeof pageTitleSlots)[number]
export type PageTitleState = (typeof pageTitleStates)[number]
export type PageTitleVisualArchetype = (typeof pageTitleVisualArchetypes)[number]

export interface PageTitleContract {
  defaultDisplay: PageTitleDisplay
  displays: readonly PageTitleDisplay[]
  slots: readonly PageTitleSlot[]
  states: readonly PageTitleState[]
  visualArchetypes: readonly PageTitleVisualArchetype[]
}

export const pageTitleContract = {
  defaultDisplay: 'large',
  displays: pageTitleDisplays,
  slots: pageTitleSlots,
  states: pageTitleStates,
  visualArchetypes: pageTitleVisualArchetypes,
} satisfies PageTitleContract
