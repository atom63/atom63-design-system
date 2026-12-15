// Generated from the `contract` block of packages/design/components/slider/component.json
// (through packages/ui-foundation/contracts/components/slider.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const sliderOrientations = ['horizontal', 'vertical'] as const
export const sliderModes = ['single', 'range'] as const
export const sliderTones = ['accent', 'neutral'] as const
export const sliderStates = ['rest', 'focus-visible', 'dragging', 'disabled'] as const
export const sliderSlots = [
  'slider',
  'slider-value',
  'slider-control',
  'slider-track',
  'slider-indicator',
  'slider-thumb',
] as const
export const sliderVisualArchetypes = ['range'] as const satisfies readonly VisualArchetypeId[]

export type SliderOrientation = (typeof sliderOrientations)[number]
export type SliderMode = (typeof sliderModes)[number]
export type SliderTone = (typeof sliderTones)[number]
export type SliderState = (typeof sliderStates)[number]
export type SliderSlot = (typeof sliderSlots)[number]
export type SliderVisualArchetype = (typeof sliderVisualArchetypes)[number]

export interface SliderContract {
  defaultOrientation: SliderOrientation
  defaultTone: SliderTone
  orientations: readonly SliderOrientation[]
  modes: readonly SliderMode[]
  states: readonly SliderState[]
  slots: readonly SliderSlot[]
  visualArchetypes: readonly SliderVisualArchetype[]
  tones: readonly SliderTone[]
}

export const sliderContract = {
  defaultOrientation: 'horizontal',
  defaultTone: 'neutral',
  orientations: sliderOrientations,
  modes: sliderModes,
  states: sliderStates,
  slots: sliderSlots,
  visualArchetypes: sliderVisualArchetypes,
  tones: sliderTones,
} satisfies SliderContract
