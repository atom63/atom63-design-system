// Generated from the `contract` block of packages/design/components/grid-chrome/component.json
// (through packages/ui-foundation/contracts/components/grid-chrome.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// GridChrome: page rails, rules with crosshair marks and column guides in hairlines, in three tones
// and a dashed or solid line.

export const gridChromeTones = ['subtle', 'neutral', 'strong'] as const
export const gridChromeLineStyles = ['dashed', 'solid'] as const
export const gridChromeSlots = [
  'grid-chrome',
  'grid-chrome-rails-root',
  'grid-chrome-rails',
  'grid-rule',
  'grid-rule-line',
  'grid-rule-crosshairs',
  'grid-crosshair',
  'grid-guides',
  'grid-guide',
] as const
export const gridChromeVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type GridChromeTone = (typeof gridChromeTones)[number]
export type GridChromeLineStyle = (typeof gridChromeLineStyles)[number]
export type GridChromeSlot = (typeof gridChromeSlots)[number]
export type GridChromeVisualArchetype = (typeof gridChromeVisualArchetypes)[number]

export interface GridChromeContract {
  defaultTone: GridChromeTone
  defaultLineStyle: GridChromeLineStyle
  tones: readonly GridChromeTone[]
  lineStyles: readonly GridChromeLineStyle[]
  slots: readonly GridChromeSlot[]
  visualArchetypes: readonly GridChromeVisualArchetype[]
}

export const gridChromeContract = {
  defaultTone: 'neutral',
  defaultLineStyle: 'dashed',
  tones: gridChromeTones,
  lineStyles: gridChromeLineStyles,
  slots: gridChromeSlots,
  visualArchetypes: gridChromeVisualArchetypes,
} satisfies GridChromeContract
