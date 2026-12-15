// Generated from the `contract` block of packages/design/components/toggle/component.json
// (through packages/ui-foundation/contracts/components/toggle.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const toggleSizes = ['sm', 'md', 'lg'] as const
export const toggleTones = ['neutral', 'accent', 'subtle'] as const
export const toggleStates = [
  'off',
  'on',
  'rest',
  'hover',
  'pressed',
  'disabled',
  'focus-visible',
] as const
export const toggleSlots = ['toggle', 'toggle-content'] as const
export const toggleTokenSlots = [
  'toggle.background',
  'toggle.foreground',
  'toggle.hoverBackground',
  'toggle.onBackground',
  'toggle.onForeground',
  'toggle.primaryBackground',
  'toggle.primaryForeground',
  'toggle.borderWidth',
  'toggle.radius',
  'toggle.gloss',
  'toggle.shadow',
  'toggle.shadowActive',
  'toggle.textShadow',
] as const
export const toggleVisualArchetypes = ['toggle'] as const satisfies readonly VisualArchetypeId[]

export type ToggleSize = (typeof toggleSizes)[number]
export type ToggleTone = (typeof toggleTones)[number]
export type ToggleState = (typeof toggleStates)[number]
export type ToggleSlot = (typeof toggleSlots)[number]
export type ToggleTokenSlot = (typeof toggleTokenSlots)[number]
export type ToggleVisualArchetype = (typeof toggleVisualArchetypes)[number]

/** Earlier names of ToggleState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const toggleStateAliases = { focus: 'focus-visible' } as const satisfies Record<
  string,
  ToggleState
>

/** @deprecated An earlier name of a value of ToggleState; use the value toggleStateAliases maps it to. */
export type ToggleStateAlias = keyof typeof toggleStateAliases

export interface ToggleContract {
  defaultSize: ToggleSize
  defaultTone: ToggleTone
  sizes: readonly ToggleSize[]
  slots: readonly ToggleSlot[]
  states: readonly ToggleState[]
  tokenSlots: readonly ToggleTokenSlot[]
  tones: readonly ToggleTone[]
  visualArchetypes: readonly ToggleVisualArchetype[]
}

export const toggleContract = {
  defaultSize: 'md',
  defaultTone: 'neutral',
  sizes: toggleSizes,
  slots: toggleSlots,
  states: toggleStates,
  tokenSlots: toggleTokenSlots,
  tones: toggleTones,
  visualArchetypes: toggleVisualArchetypes,
} satisfies ToggleContract
