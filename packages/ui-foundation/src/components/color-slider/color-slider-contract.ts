// Generated from the `contract` block of packages/design/components/color-slider/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A colour choice on the system Slider: the colours on its track, the chosen one in its thumb.

export const colorSliderSlots = ['color-slider'] as const
export const colorSliderVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type ColorSliderSlot = (typeof colorSliderSlots)[number]
export type ColorSliderVisualArchetype = (typeof colorSliderVisualArchetypes)[number]

export interface ColorSliderContract {
  slots: readonly ColorSliderSlot[]
  visualArchetypes: readonly ColorSliderVisualArchetype[]
}

export const colorSliderContract = {
  slots: colorSliderSlots,
  visualArchetypes: colorSliderVisualArchetypes,
} satisfies ColorSliderContract
