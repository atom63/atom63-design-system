// Generated from the `contract` block of packages/design/components/swatch-token-control/component.json
// (through packages/ui-foundation/contracts/components/swatch-token-control.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A tray of round colour swatches, each a native radio, with a raised plate behind the chosen one.

export const swatchTokenControlSlots = [
  'swatch-token-control',
  'swatch-option',
  'swatch',
  'swatch-plate',
] as const
export const swatchTokenControlStates = ['focus-visible', 'selected', 'hover', 'rest'] as const
export const swatchTokenControlVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type SwatchTokenControlSlot = (typeof swatchTokenControlSlots)[number]
export type SwatchTokenControlState = (typeof swatchTokenControlStates)[number]
export type SwatchTokenControlVisualArchetype = (typeof swatchTokenControlVisualArchetypes)[number]

export interface SwatchTokenControlContract {
  slots: readonly SwatchTokenControlSlot[]
  states: readonly SwatchTokenControlState[]
  visualArchetypes: readonly SwatchTokenControlVisualArchetype[]
}

export const swatchTokenControlContract = {
  slots: swatchTokenControlSlots,
  states: swatchTokenControlStates,
  visualArchetypes: swatchTokenControlVisualArchetypes,
} satisfies SwatchTokenControlContract
