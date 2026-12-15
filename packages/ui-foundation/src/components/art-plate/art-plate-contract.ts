// Generated from the `contract` block of packages/design/components/art-plate/component.json
// (through packages/ui-foundation/contracts/components/art-plate.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A full-bleed picture that owns its crop: a responsive image (art-directed phone source, focal
// point per breakpoint) behind a content region placed in the picture's calm area. For a landing
// hero, a section band or a portfolio cover; not for inline figures (use Image) or cards (use Card
// media). Parallax is CSS scroll-driven, transform only, and off under reduced motion. Preview until
// its stable evidence is recorded.

// How tall the plate is: the first viewport (`viewport`), a section band (`band`), or an inset
// rounded card (`card`).
export const artPlateSizes = ['viewport', 'band', 'card'] as const
// Where the content sits on the picture. `start` and `end` take half the width from the medium
// breakpoint up.
export const artPlateSafeAreas = ['top', 'bottom', 'center', 'start', 'end'] as const
// Text over the picture: `page` keeps the theme's text roles (a calm plate in the page tone),
// `media` uses the on-media roles that hold on any picture.
export const artPlateTones = ['page', 'media'] as const
// A gradient behind the safe area, in the tone's colour, to steady the text.
export const artPlateVeils = ['none', 'soft', 'strong'] as const
export const artPlateSlots = ['art-plate', 'art-plate-image', 'art-plate-content'] as const
export const artPlateStates = ['rest'] as const
export const artPlateVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]

export type ArtPlateSize = (typeof artPlateSizes)[number]
export type ArtPlateSafeArea = (typeof artPlateSafeAreas)[number]
export type ArtPlateTone = (typeof artPlateTones)[number]
export type ArtPlateVeil = (typeof artPlateVeils)[number]
export type ArtPlateSlot = (typeof artPlateSlots)[number]
export type ArtPlateState = (typeof artPlateStates)[number]
export type ArtPlateVisualArchetype = (typeof artPlateVisualArchetypes)[number]

export interface ArtPlateContract {
  defaultSize: ArtPlateSize
  defaultSafeArea: ArtPlateSafeArea
  defaultTone: ArtPlateTone
  defaultVeil: ArtPlateVeil
  sizes: readonly ArtPlateSize[]
  safeAreas: readonly ArtPlateSafeArea[]
  tones: readonly ArtPlateTone[]
  veils: readonly ArtPlateVeil[]
  slots: readonly ArtPlateSlot[]
  states: readonly ArtPlateState[]
  visualArchetypes: readonly ArtPlateVisualArchetype[]
}

export const artPlateContract = {
  defaultSize: 'viewport',
  defaultSafeArea: 'top',
  defaultTone: 'page',
  defaultVeil: 'none',
  sizes: artPlateSizes,
  safeAreas: artPlateSafeAreas,
  tones: artPlateTones,
  veils: artPlateVeils,
  slots: artPlateSlots,
  states: artPlateStates,
  visualArchetypes: artPlateVisualArchetypes,
} satisfies ArtPlateContract
