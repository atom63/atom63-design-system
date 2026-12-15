// Generated from the `contract` block of packages/design/components/progress/component.json
// (through packages/ui-foundation/contracts/components/progress.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const progressStates = ['indeterminate', 'progressing', 'complete'] as const
export const progressTones = ['accent', 'neutral'] as const
export const progressValueTones = ['neutral', 'muted'] as const
export const progressSlots = [
  'progress',
  'progress-label',
  'progress-track',
  'progress-indicator',
  'progress-value',
] as const
export const progressVisualArchetypes = ['range'] as const satisfies readonly VisualArchetypeId[]

export type ProgressState = (typeof progressStates)[number]
export type ProgressTone = (typeof progressTones)[number]
export type ProgressValueTone = (typeof progressValueTones)[number]
export type ProgressSlot = (typeof progressSlots)[number]
export type ProgressVisualArchetype = (typeof progressVisualArchetypes)[number]

export interface ProgressContract {
  slots: readonly ProgressSlot[]
  defaultTone: ProgressTone
  defaultValueTone: ProgressValueTone
  states: readonly ProgressState[]
  visualArchetypes: readonly ProgressVisualArchetype[]
  tones: readonly ProgressTone[]
  valueTones: readonly ProgressValueTone[]
}

export const progressContract = {
  slots: progressSlots,
  defaultTone: 'neutral',
  defaultValueTone: 'neutral',
  states: progressStates,
  visualArchetypes: progressVisualArchetypes,
  tones: progressTones,
  valueTones: progressValueTones,
} satisfies ProgressContract
