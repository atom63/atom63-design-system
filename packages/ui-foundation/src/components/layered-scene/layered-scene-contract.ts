// Generated from the `contract` block of packages/design/components/layered-scene/component.json
// (through packages/ui-foundation/contracts/components/layered-scene.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// Three fixed layers in one box: the plate at the back (an ArtPlate), the copy and a stage of live
// product UI in the middle, and an optional foreground cut-out of the plate at the front. The scene
// is a two-row grid: the copy takes the first row and the stage the second, at the bottom, so the
// stage never covers the headline and the plate grows when the content needs more room. The
// foreground is aria-hidden, takes no pointer events and covers the same box as the plate, so the
// cut-out lines up when it gets the plate's focal points; it is hidden below the medium breakpoint
// unless asked. Layers use the in-context z band (--z-layer-below, --z-layer-default,
// --z-layer-raised). Keep text and controls out from under the cut-out;
// scripts/design-system/lib/foreground-occlusion.mjs checks it. Preview until its stable evidence is
// recorded.

// Where the stage sits on the plate: centred, or docked to the inline end or start, always at the
// bottom.
export const layeredScenePlacements = ['center-bottom', 'end-bottom', 'start-bottom'] as const
// Stage width from the medium breakpoint up: `wide` (about two thirds of the scene) or `half`. Below
// it the stage takes the content width.
export const layeredSceneWidths = ['wide', 'half'] as const
export const layeredSceneSlots = [
  'layered-scene',
  'layered-scene-content',
  'layered-scene-stage',
  'layered-scene-foreground',
] as const
export const layeredSceneStates = ['rest'] as const
export const layeredSceneVisualArchetypes = [
  'surface',
] as const satisfies readonly VisualArchetypeId[]

export type LayeredScenePlacement = (typeof layeredScenePlacements)[number]
export type LayeredSceneWidth = (typeof layeredSceneWidths)[number]
export type LayeredSceneSlot = (typeof layeredSceneSlots)[number]
export type LayeredSceneState = (typeof layeredSceneStates)[number]
export type LayeredSceneVisualArchetype = (typeof layeredSceneVisualArchetypes)[number]

export interface LayeredSceneContract {
  defaultPlacement: LayeredScenePlacement
  defaultWidth: LayeredSceneWidth
  placements: readonly LayeredScenePlacement[]
  widths: readonly LayeredSceneWidth[]
  slots: readonly LayeredSceneSlot[]
  states: readonly LayeredSceneState[]
  visualArchetypes: readonly LayeredSceneVisualArchetype[]
}

export const layeredSceneContract = {
  defaultPlacement: 'center-bottom',
  defaultWidth: 'wide',
  placements: layeredScenePlacements,
  widths: layeredSceneWidths,
  slots: layeredSceneSlots,
  states: layeredSceneStates,
  visualArchetypes: layeredSceneVisualArchetypes,
} satisfies LayeredSceneContract
