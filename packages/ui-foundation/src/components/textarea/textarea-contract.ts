// Generated from the `contract` block of packages/design/components/textarea/component.json
// (through packages/ui-foundation/contracts/components/textarea.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const textareaSizes = ['sm', 'md', 'lg'] as const
// Field chrome, the same axis as Input's so a form's multi-line field matches its single-line ones.
// default: the outlined form field. filled: a muted fill with no resting border. plain: no border or
// fill and a separator below, for a field inside a menu, popover or composer.
export const textareaVariants = ['default', 'filled', 'plain'] as const
export const textareaStates = ['rest', 'hover', 'focus-visible', 'disabled', 'invalid'] as const
export const textareaSlots = ['textarea-control', 'textarea'] as const
export const textareaTokenSlots = [
  'field.background',
  'field.border',
  'field.radius',
  'field.shadow',
  'field.focusRing',
  'field.focusBorder',
  'field.paddingInline',
  'field.paddingBlock',
  'field.fontSize',
  'field.minHeight',
] as const
export const textareaVisualArchetypes = ['field'] as const satisfies readonly VisualArchetypeId[]

export type TextareaSize = (typeof textareaSizes)[number]
export type TextareaVariant = (typeof textareaVariants)[number]
export type TextareaState = (typeof textareaStates)[number]
export type TextareaSlot = (typeof textareaSlots)[number]
export type TextareaTokenSlot = (typeof textareaTokenSlots)[number]
export type TextareaVisualArchetype = (typeof textareaVisualArchetypes)[number]

/** Earlier names of TextareaState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const textareaStateAliases = { focus: 'focus-visible' } as const satisfies Record<
  string,
  TextareaState
>

/** @deprecated An earlier name of a value of TextareaState; use the value textareaStateAliases maps it to. */
export type TextareaStateAlias = keyof typeof textareaStateAliases

export interface TextareaContract {
  defaultSize: TextareaSize
  defaultVariant: TextareaVariant
  sizes: readonly TextareaSize[]
  variants: readonly TextareaVariant[]
  states: readonly TextareaState[]
  slots: readonly TextareaSlot[]
  tokenSlots: readonly TextareaTokenSlot[]
  visualArchetypes: readonly TextareaVisualArchetype[]
}

export const textareaContract = {
  defaultSize: 'md',
  defaultVariant: 'default',
  sizes: textareaSizes,
  variants: textareaVariants,
  states: textareaStates,
  slots: textareaSlots,
  tokenSlots: textareaTokenSlots,
  visualArchetypes: textareaVisualArchetypes,
} satisfies TextareaContract
