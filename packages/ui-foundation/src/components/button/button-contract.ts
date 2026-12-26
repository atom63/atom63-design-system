// Generated from the `contract` block of packages/design/components/button/component.json
// (through packages/ui-foundation/contracts/components/button.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// `default` is the neutral solid: high emphasis without the brand colour (a white play button on
// dark, a black Pay button). `primary` is the main action when the product's main action is in its
// brand colour; use the accent for one or two cues per view, and keep it where the product's main
// action or links are brand-coloured. `raised` is a light button with a soft shadow and no border,
// the floating button over a map or a light photo with shape="round".

export const buttonVariants = [
  'default',
  'primary',
  'secondary',
  'raised',
  'destructive',
  'destructive-outline',
  'outline',
  'dashed',
  'ghost',
  'link',
  'overlay',
  'glass',
] as const
export const buttonSizes = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  'tile',
  'icon-xs',
  'icon-sm',
  'icon',
  'icon-lg',
  'icon-xl',
] as const
export const buttonShapes = ['default', 'round'] as const
export const buttonTones = ['neutral', 'muted'] as const
export const buttonEdges = ['start', 'end', 'both'] as const
export const buttonStates = [
  'rest',
  'hover',
  'pressed',
  'focus-visible',
  'disabled',
  'loading',
] as const
export const buttonSlots = ['button', 'button-label', 'button-spinner', 'button-indicator'] as const
export const buttonTokenSlots = [
  'button.background',
  'button.foreground',
  'button.border.color',
  'button.border.width',
  'button.radius',
  'button.shadow',
  'button.focusRing',
  'button.height',
  'button.paddingInline',
  'button.gap',
  'button.iconSize',
  'button.motion.press',
] as const
export const buttonVisualArchetypes = ['action'] as const satisfies readonly VisualArchetypeId[]

export type ButtonVariant = (typeof buttonVariants)[number]
export type ButtonSize = (typeof buttonSizes)[number]
export type ButtonShape = (typeof buttonShapes)[number]
export type ButtonTone = (typeof buttonTones)[number]
export type ButtonEdge = (typeof buttonEdges)[number]
export type ButtonState = (typeof buttonStates)[number]
export type ButtonSlot = (typeof buttonSlots)[number]
export type ButtonTokenSlot = (typeof buttonTokenSlots)[number]
export type ButtonVisualArchetype = (typeof buttonVisualArchetypes)[number]

/** Earlier names of ButtonState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const buttonStateAliases = { focusVisible: 'focus-visible' } as const satisfies Record<
  string,
  ButtonState
>

/** @deprecated An earlier name of a value of ButtonState; use the value buttonStateAliases maps it to. */
export type ButtonStateAlias = keyof typeof buttonStateAliases

export interface ButtonContract {
  defaultShape: ButtonShape
  defaultSize: ButtonSize
  defaultTone: ButtonTone
  defaultVariant: ButtonVariant
  edges: readonly ButtonEdge[]
  shapes: readonly ButtonShape[]
  sizes: readonly ButtonSize[]
  slots: readonly ButtonSlot[]
  states: readonly ButtonState[]
  tokenSlots: readonly ButtonTokenSlot[]
  tones: readonly ButtonTone[]
  variants: readonly ButtonVariant[]
  visualArchetypes: readonly ButtonVisualArchetype[]
}

export const buttonContract = {
  defaultShape: 'default',
  defaultSize: 'md',
  defaultTone: 'neutral',
  defaultVariant: 'default',
  edges: buttonEdges,
  shapes: buttonShapes,
  sizes: buttonSizes,
  slots: buttonSlots,
  states: buttonStates,
  tokenSlots: buttonTokenSlots,
  tones: buttonTones,
  variants: buttonVariants,
  visualArchetypes: buttonVisualArchetypes,
} satisfies ButtonContract
