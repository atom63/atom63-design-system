// Generated from the `contract` block of packages/design/components/stat/component.json
// (through packages/ui-foundation/contracts/components/stat.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A key figure, as a dashboard's KPI row draws it: a description list whose term is the label
// (secondary text) and whose first definition is the value (the title-1 role, strong, in tabular
// figures). An optional change follows as a second definition: an arrow for its direction, its text
// and, after it, the comparison in secondary text. Direction (data-direction) picks the arrow and
// tone (data-tone) the colour, separately, because a rising cost is bad news; the change's text
// carries its sign, so the figure never relies on the arrow or the colour alone. Stat draws no
// surface of its own: put it in a Card.

// Which way the change went, drawn as an arrow beside its text.
export const statDirections = ['up', 'down'] as const
// Whether the change is good, bad or neither: `positive` takes the success text colour, `negative`
// the danger text colour, `neutral` the secondary text colour.
export const statTones = ['neutral', 'positive', 'negative'] as const
export const statSlots = [
  'stat',
  'stat-label',
  'stat-value',
  'stat-change',
  'stat-comparison',
] as const
export const statStates = ['rest'] as const
export const statVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]

export type StatDirection = (typeof statDirections)[number]
export type StatTone = (typeof statTones)[number]
export type StatSlot = (typeof statSlots)[number]
export type StatState = (typeof statStates)[number]
export type StatVisualArchetype = (typeof statVisualArchetypes)[number]

export interface StatContract {
  directions: readonly StatDirection[]
  defaultTone: StatTone
  tones: readonly StatTone[]
  slots: readonly StatSlot[]
  states: readonly StatState[]
  visualArchetypes: readonly StatVisualArchetype[]
}

export const statContract = {
  directions: statDirections,
  defaultTone: 'neutral',
  tones: statTones,
  slots: statSlots,
  states: statStates,
  visualArchetypes: statVisualArchetypes,
} satisfies StatContract
