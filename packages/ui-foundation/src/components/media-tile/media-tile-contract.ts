// Generated from the `contract` block of packages/design/components/media-tile/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const mediaTileVariants = ['default', 'plain'] as const
export const mediaTileSizes = ['sm', 'md'] as const
export const mediaTileCaptions = ['visible', 'hidden'] as const
export const mediaTileIndicators = ['none', 'check'] as const
export const mediaTileTones = ['neutral', 'accent'] as const
export const mediaTileCaptionLines = [1, 2, 3] as const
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

export type MediaTileVariant = (typeof mediaTileVariants)[number]
export type MediaTileSize = (typeof mediaTileSizes)[number]
export type MediaTileCaption = (typeof mediaTileCaptions)[number]
export type MediaTileIndicator = (typeof mediaTileIndicators)[number]
export type MediaTileTone = (typeof mediaTileTones)[number]
export type MediaTileCaptionLine = (typeof mediaTileCaptionLines)[number]
export type MediaTileSlot = (typeof mediaTileSlots)[number]
export type MediaTileState = (typeof mediaTileStates)[number]
export type MediaTileVisualArchetype = (typeof mediaTileVisualArchetypes)[number]

export interface MediaTileContract {
  defaultVariant: MediaTileVariant
  defaultSize: MediaTileSize
  defaultCaption: MediaTileCaption
  defaultIndicator: MediaTileIndicator
  defaultTone: MediaTileTone
  defaultCaptionLine: MediaTileCaptionLine
  sizes: readonly MediaTileSize[]
  slots: readonly MediaTileSlot[]
  states: readonly MediaTileState[]
  visualArchetypes: readonly MediaTileVisualArchetype[]
  captions: readonly MediaTileCaption[]
  indicators: readonly MediaTileIndicator[]
  tones: readonly MediaTileTone[]
  captionLines: readonly MediaTileCaptionLine[]
  variants: readonly MediaTileVariant[]
}

export const mediaTileContract = {
  defaultVariant: 'default',
  defaultSize: 'md',
  defaultCaption: 'visible',
  defaultIndicator: 'none',
  defaultTone: 'neutral',
  defaultCaptionLine: 1,
  sizes: mediaTileSizes,
  slots: mediaTileSlots,
  states: mediaTileStates,
  visualArchetypes: mediaTileVisualArchetypes,
  captions: mediaTileCaptions,
  indicators: mediaTileIndicators,
  tones: mediaTileTones,
  captionLines: mediaTileCaptionLines,
  variants: mediaTileVariants,
} satisfies MediaTileContract
