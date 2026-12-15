// Generated from the `contract` block of packages/design/components/tab-bar/component.json
// (through packages/ui-foundation/contracts/components/tab-bar.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The bottom navigation of a phone app: a nav landmark holding four or five destinations, each a
// link of at least 56px with an icon over a short label. The current destination carries
// aria-current="page" and the selected text color; tone accent (data-tone) opts it into the accent
// color. The bar does not fix itself to the viewport: AppView's tabBar slot docks it and gives it
// the bottom safe-area inset. A destination can carry a badge: a count (capped at 99+) or a dot at
// the icon's top-end corner, in the primary (brand) fill with a ring in the bar's surface color,
// read after the label ("Inbox, 8"; badgeLabel overrides the words). Links render as anchors unless
// renderLink returns a router's link.

export const tabBarTones = ['neutral', 'accent'] as const
export const tabBarSlots = [
  'tab-bar',
  'tab-bar-list',
  'tab-bar-item',
  'tab-bar-icon',
  'tab-bar-badge',
  'tab-bar-label',
] as const
export const tabBarStates = ['rest', 'hover', 'current', 'focus-visible'] as const
export const tabBarVisualArchetypes = ['segment'] as const satisfies readonly VisualArchetypeId[]

export type TabBarTone = (typeof tabBarTones)[number]
export type TabBarSlot = (typeof tabBarSlots)[number]
export type TabBarState = (typeof tabBarStates)[number]
export type TabBarVisualArchetype = (typeof tabBarVisualArchetypes)[number]

export interface TabBarContract {
  defaultTone: TabBarTone
  tones: readonly TabBarTone[]
  slots: readonly TabBarSlot[]
  states: readonly TabBarState[]
  visualArchetypes: readonly TabBarVisualArchetype[]
}

export const tabBarContract = {
  defaultTone: 'neutral',
  tones: tabBarTones,
  slots: tabBarSlots,
  states: tabBarStates,
  visualArchetypes: tabBarVisualArchetypes,
} satisfies TabBarContract
