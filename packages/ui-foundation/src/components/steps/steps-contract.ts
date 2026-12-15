// Generated from the `contract` block of packages/design/components/steps/component.json
// (through packages/ui-foundation/contracts/components/steps.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// Where a task stands in a short, fixed sequence of steps. Each step is done, current or still to
// do. `segments` draws one equal bar per step, compact enough for a list row; `labelled` draws a
// numbered marker and a label per step, for a header. Neutral by default; `tone="accent"` when the
// current step is one of the view's accent cues.

export const stepsVariants = ['segments', 'labelled'] as const
export const stepsStepStates = ['done', 'current', 'todo'] as const
export const stepsTones = ['neutral', 'accent'] as const
export const stepsSlots = [
  'steps',
  'steps-item',
  'steps-segment',
  'steps-marker',
  'steps-label',
] as const
export const stepsStates = ['rest'] as const
export const stepsVisualArchetypes = ['marker'] as const satisfies readonly VisualArchetypeId[]

export type StepsVariant = (typeof stepsVariants)[number]
export type StepState = (typeof stepsStepStates)[number]
export type StepsTone = (typeof stepsTones)[number]
export type StepsSlot = (typeof stepsSlots)[number]
export type StepsState = (typeof stepsStates)[number]
export type StepsVisualArchetype = (typeof stepsVisualArchetypes)[number]

export interface StepsContract {
  defaultVariant: StepsVariant
  defaultTone: StepsTone
  variants: readonly StepsVariant[]
  stepStates: readonly StepState[]
  tones: readonly StepsTone[]
  slots: readonly StepsSlot[]
  states: readonly StepsState[]
  visualArchetypes: readonly StepsVisualArchetype[]
}

export const stepsContract = {
  defaultVariant: 'segments',
  defaultTone: 'neutral',
  variants: stepsVariants,
  stepStates: stepsStepStates,
  tones: stepsTones,
  slots: stepsSlots,
  states: stepsStates,
  visualArchetypes: stepsVisualArchetypes,
} satisfies StepsContract
