// Generated from the `contract` block of packages/design/components/button-group/component.json
// (through packages/ui-foundation/contracts/components/button-group.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// Faithful to prod @atom63/ui button-group: horizontal|vertical orientation and the full text/icon
// size ramp. Sizes drive the welded control heights; the text sizes (xs..xl) size the text/label
// runs, the icon-* sizes make square icon-button runs. The DS recipe reads these off
// data-orientation / data-size.

export const buttonGroupOrientations = ['horizontal', 'vertical'] as const
export const buttonGroupSizes = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  'icon-xs',
  'icon-sm',
  'icon',
  'icon-lg',
  'icon-xl',
] as const
export const buttonGroupSlots = [
  'button-group',
  'button-group-text',
  'button-group-separator',
] as const
export const buttonGroupStates = ['rest', 'focus-within'] as const
export const buttonGroupVisualArchetypes = [
  'action',
  'segment',
] as const satisfies readonly VisualArchetypeId[]

export type ButtonGroupOrientation = (typeof buttonGroupOrientations)[number]
export type ButtonGroupSize = (typeof buttonGroupSizes)[number]
export type ButtonGroupSlot = (typeof buttonGroupSlots)[number]
export type ButtonGroupState = (typeof buttonGroupStates)[number]
export type ButtonGroupVisualArchetype = (typeof buttonGroupVisualArchetypes)[number]

/** Earlier names of ButtonGroupSize values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const buttonGroupSizeAliases = { default: 'md' } as const satisfies Record<
  string,
  ButtonGroupSize
>

/** @deprecated An earlier name of a value of ButtonGroupSize; use the value buttonGroupSizeAliases maps it to. */
export type ButtonGroupSizeAlias = keyof typeof buttonGroupSizeAliases

export interface ButtonGroupContract {
  defaultOrientation: ButtonGroupOrientation
  defaultSize: ButtonGroupSize
  orientations: readonly ButtonGroupOrientation[]
  sizes: readonly ButtonGroupSize[]
  slots: readonly ButtonGroupSlot[]
  states: readonly ButtonGroupState[]
  visualArchetypes: readonly ButtonGroupVisualArchetype[]
}

export const buttonGroupContract = {
  defaultOrientation: 'horizontal',
  defaultSize: 'md',
  orientations: buttonGroupOrientations,
  sizes: buttonGroupSizes,
  slots: buttonGroupSlots,
  states: buttonGroupStates,
  visualArchetypes: buttonGroupVisualArchetypes,
} satisfies ButtonGroupContract
