// Generated from the `contract` block of packages/design/components/field/component.json
// (through packages/ui-foundation/contracts/components/field.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const fieldOrientations = ['vertical', 'horizontal', 'responsive'] as const
export const fieldLegendVariants = ['legend', 'label'] as const
export const fieldStates = ['rest', 'invalid', 'disabled'] as const
export const fieldSlots = [
  'field-set',
  'field-legend',
  'field-group',
  'field',
  'field-content',
  'field-label',
  'field-title',
  'field-description',
  'field-separator',
  'field-separator-content',
  'field-error',
] as const
export const fieldVisualArchetypes = [
  'field',
  'choice',
] as const satisfies readonly VisualArchetypeId[]

export type FieldOrientation = (typeof fieldOrientations)[number]
export type FieldLegendVariant = (typeof fieldLegendVariants)[number]
export type FieldState = (typeof fieldStates)[number]
export type FieldSlot = (typeof fieldSlots)[number]
export type FieldVisualArchetype = (typeof fieldVisualArchetypes)[number]

/** Earlier names of FieldState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const fieldStateAliases = { default: 'rest' } as const satisfies Record<string, FieldState>

/** @deprecated An earlier name of a value of FieldState; use the value fieldStateAliases maps it to. */
export type FieldStateAlias = keyof typeof fieldStateAliases

export interface FieldContract {
  defaultLegendVariant: FieldLegendVariant
  defaultOrientation: FieldOrientation
  legendVariants: readonly FieldLegendVariant[]
  orientations: readonly FieldOrientation[]
  slots: readonly FieldSlot[]
  states: readonly FieldState[]
  visualArchetypes: readonly FieldVisualArchetype[]
}

export const fieldContract = {
  defaultLegendVariant: 'legend',
  defaultOrientation: 'vertical',
  legendVariants: fieldLegendVariants,
  orientations: fieldOrientations,
  slots: fieldSlots,
  states: fieldStates,
  visualArchetypes: fieldVisualArchetypes,
} satisfies FieldContract
