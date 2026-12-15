// Generated from the `contract` block of packages/design/components/input/component.json
// (through packages/ui-foundation/contracts/components/input.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const inputSizes = ['sm', 'md', 'lg'] as const
// Field chrome. default: the outlined form field. filled: a muted fill with no resting border, for
// search and filter fields with an icon and placeholder. plain: no border or fill and a separator
// below, for a field inside a menu, popover or command palette.
export const inputVariants = ['default', 'filled', 'plain'] as const
export const inputStates = ['rest', 'hover', 'focus-visible', 'disabled', 'invalid'] as const
// Two-part anatomy (mirrors Base UI / production @atom63/ui input): a control wrapper owns the
// chrome, the inner input is the transparent text field.
export const inputSlots = ['input-control', 'input'] as const
export const inputTokenSlots = [
  'field.background',
  'field.border',
  'field.radius',
  'field.shadow',
  'field.focusRing',
  'field.focusBorder',
  'field.height',
  'field.paddingInline',
  'field.fontSize',
] as const
export const inputVisualArchetypes = ['field'] as const satisfies readonly VisualArchetypeId[]

export type InputSize = (typeof inputSizes)[number]
export type InputVariant = (typeof inputVariants)[number]
export type InputState = (typeof inputStates)[number]
export type InputSlot = (typeof inputSlots)[number]
export type InputTokenSlot = (typeof inputTokenSlots)[number]
export type InputVisualArchetype = (typeof inputVisualArchetypes)[number]

/** Earlier names of InputState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const inputStateAliases = { focus: 'focus-visible' } as const satisfies Record<
  string,
  InputState
>

/** @deprecated An earlier name of a value of InputState; use the value inputStateAliases maps it to. */
export type InputStateAlias = keyof typeof inputStateAliases

export interface InputContract {
  defaultSize: InputSize
  defaultVariant: InputVariant
  slots: readonly InputSlot[]
  states: readonly InputState[]
  variants: readonly InputVariant[]
  tokenSlots: readonly InputTokenSlot[]
  sizes: readonly InputSize[]
  visualArchetypes: readonly InputVisualArchetype[]
}

export const inputContract = {
  defaultSize: 'md',
  defaultVariant: 'default',
  slots: inputSlots,
  states: inputStates,
  variants: inputVariants,
  tokenSlots: inputTokenSlots,
  sizes: inputSizes,
  visualArchetypes: inputVisualArchetypes,
} satisfies InputContract

// Composable group: the group owns the shared field chrome; addons align to either inline edge or
// stack above/below a multiline field.
export const inputGroupSlots = [
  'input-group',
  'input-group-addon',
  'input-group-button',
  'input-group-text',
] as const
export const inputGroupAligns = ['inline-start', 'inline-end', 'block-start', 'block-end'] as const
export const inputGroupVisualArchetypes = ['field'] as const satisfies readonly VisualArchetypeId[]

export type InputGroupSlot = (typeof inputGroupSlots)[number]
export type InputGroupAlign = (typeof inputGroupAligns)[number]
export type InputGroupVisualArchetype = (typeof inputGroupVisualArchetypes)[number]

export interface InputGroupContract {
  aligns: readonly InputGroupAlign[]
  slots: readonly InputGroupSlot[]
  variants: readonly InputVariant[]
  visualArchetypes: readonly InputGroupVisualArchetype[]
}

export const inputGroupContract = {
  aligns: inputGroupAligns,
  slots: inputGroupSlots,
  variants: inputVariants,
  visualArchetypes: inputGroupVisualArchetypes,
} satisfies InputGroupContract
