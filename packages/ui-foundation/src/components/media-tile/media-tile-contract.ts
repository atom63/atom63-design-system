// Generated from the `contract` block of packages/design/components/media-tile/component.json
// (through packages/ui-foundation/contracts/components/media-tile.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const mediaTileSizes = ['sm', 'md'] as const
export const mediaTileIndicators = ['none', 'check'] as const
export const mediaTileTones = ['neutral', 'accent'] as const
export const mediaTileSlots = [
  'media-tile',
  'media-tile-button',
  'media-tile-media',
  'media-tile-check',
  'media-tile-corner',
  'media-tile-caption',
  'media-tile-label',
  'media-tile-description',
  'media-tile-actions',
] as const
export const mediaTileStates = [
  'rest',
  'hover',
  'focus-visible',
  'pressed',
  'muted',
  'disabled',
] as const
export const mediaTileVisualArchetypes = ['toggle'] as const satisfies readonly VisualArchetypeId[]

export type MediaTileSize = (typeof mediaTileSizes)[number]
export type MediaTileIndicator = (typeof mediaTileIndicators)[number]
export type MediaTileTone = (typeof mediaTileTones)[number]
export type MediaTileSlot = (typeof mediaTileSlots)[number]
export type MediaTileState = (typeof mediaTileStates)[number]
export type MediaTileVisualArchetype = (typeof mediaTileVisualArchetypes)[number]

export interface MediaTileContract {
  defaultSize: MediaTileSize
  defaultIndicator: MediaTileIndicator
  defaultTone: MediaTileTone
  sizes: readonly MediaTileSize[]
  slots: readonly MediaTileSlot[]
  states: readonly MediaTileState[]
  visualArchetypes: readonly MediaTileVisualArchetype[]
  indicators: readonly MediaTileIndicator[]
  tones: readonly MediaTileTone[]
}

export const mediaTileContract = {
  defaultSize: 'md',
  defaultIndicator: 'none',
  defaultTone: 'neutral',
  sizes: mediaTileSizes,
  slots: mediaTileSlots,
  states: mediaTileStates,
  visualArchetypes: mediaTileVisualArchetypes,
  indicators: mediaTileIndicators,
  tones: mediaTileTones,
} satisfies MediaTileContract
