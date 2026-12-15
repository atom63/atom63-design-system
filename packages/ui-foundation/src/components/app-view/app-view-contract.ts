// Generated from the `contract` block of packages/design/components/app-view/component.json
// (through packages/ui-foundation/contracts/components/app-view.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The full-window frame of a product view: the bar across the top, a side panel, the main region
// (the only part that scrolls, unless scroll="document"), content floating over it, a bar docked at
// the bottom and bottom navigation. layout="window" draws a desktop window, layout="phone" a phone
// app screen. The side panel is 18rem wide; panelWidth (or --a63-app-view-panel-width) changes it,
// and resizable lets people drag or arrow-key the panel's and the aside's edges, within bounds,
// optionally remembered under resizeStorageKey. A window can add a rail before the panel (an icon
// column, 4rem, from md up) and an aside after the main region (a thread or details pane, 22rem,
// from lg up); topBarSpan="main" starts the top bar after the rail and panel, which then run full
// height. A flush view splits its top bar and docked bar from the main region with a hairline;
// barDividers="hidden" drops both, for a screen such as onboarding whose bars sit on the page. Each
// safe-area inset has one owner: the top bar takes the top inset (with no top bar, the first block
// of the main region pads itself); the tab bar takes the bottom inset, else the docked bar, else the
// main region; the root takes the inline insets. scroll="document" lets the page scroll instead, for
// a phone web app or a PWA in a browser: the top bar sticks to the top, the docked bar and the tab
// bar stick to the bottom, the side columns stick under the top bar, and --a63-app-view-top-bar-size
// and --a63-app-view-bottom-size give the bars' heights for sticky content inside the page.

export const appViewLayouts = ['window', 'phone'] as const
export const appViewChromes = ['inset', 'flush'] as const
export const appViewTopBarSpans = ['window', 'main'] as const
export const appViewBarDividers = ['visible', 'hidden'] as const
export const appViewScrolls = ['region', 'document'] as const
export const appViewSlots = [
  'app-view',
  'app-view-top-bar',
  'app-view-body',
  'app-view-rail',
  'app-view-panel',
  'app-view-content',
  'app-view-main',
  'app-view-overlay',
  'app-view-aside',
  'app-view-resize-handle',
  'app-view-bottom-bar',
  'app-view-tab-bar',
] as const
export const appViewVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]

export type AppViewLayout = (typeof appViewLayouts)[number]
export type AppViewChrome = (typeof appViewChromes)[number]
export type AppViewTopBarSpan = (typeof appViewTopBarSpans)[number]
export type AppViewBarDivider = (typeof appViewBarDividers)[number]
export type AppViewScroll = (typeof appViewScrolls)[number]
export type AppViewSlot = (typeof appViewSlots)[number]
export type AppViewVisualArchetype = (typeof appViewVisualArchetypes)[number]

export interface AppViewContract {
  defaultLayout: AppViewLayout
  defaultChrome: AppViewChrome
  defaultTopBarSpan: AppViewTopBarSpan
  defaultBarDividers: AppViewBarDivider
  defaultScroll: AppViewScroll
  layouts: readonly AppViewLayout[]
  chromes: readonly AppViewChrome[]
  topBarSpans: readonly AppViewTopBarSpan[]
  barDividers: readonly AppViewBarDivider[]
  scrolls: readonly AppViewScroll[]
  slots: readonly AppViewSlot[]
  visualArchetypes: readonly AppViewVisualArchetype[]
}

export const appViewContract = {
  defaultLayout: 'window',
  defaultChrome: 'inset',
  defaultTopBarSpan: 'window',
  defaultBarDividers: 'visible',
  defaultScroll: 'region',
  layouts: appViewLayouts,
  chromes: appViewChromes,
  topBarSpans: appViewTopBarSpans,
  barDividers: appViewBarDividers,
  scrolls: appViewScrolls,
  slots: appViewSlots,
  visualArchetypes: appViewVisualArchetypes,
} satisfies AppViewContract
