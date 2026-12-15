// Generated from the `contract` block of packages/design/components/property-row/component.json
// (through packages/ui-foundation/contracts/components/property-row.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const propertyRowOrientations = ['vertical', 'horizontal'] as const
export const propertyRowSizes = ['sm', 'md'] as const
export const propertyRowSlots = [
  'property-row',
  'property-row-header',
  'property-row-label',
  'property-row-value',
  'property-row-actions',
  'property-row-control',
] as const
export const propertyRowStates = ['rest', 'disabled'] as const
export const propertyRowVisualArchetypes = ['field'] as const satisfies readonly VisualArchetypeId[]

export type PropertyRowOrientation = (typeof propertyRowOrientations)[number]
export type PropertyRowSize = (typeof propertyRowSizes)[number]
export type PropertyRowSlot = (typeof propertyRowSlots)[number]
export type PropertyRowState = (typeof propertyRowStates)[number]
export type PropertyRowVisualArchetype = (typeof propertyRowVisualArchetypes)[number]

export interface PropertyRowContract {
  defaultOrientation: PropertyRowOrientation
  defaultSize: PropertyRowSize
  orientations: readonly PropertyRowOrientation[]
  sizes: readonly PropertyRowSize[]
  slots: readonly PropertyRowSlot[]
  states: readonly PropertyRowState[]
  visualArchetypes: readonly PropertyRowVisualArchetype[]
}

export const propertyRowContract = {
  defaultOrientation: 'vertical',
  defaultSize: 'md',
  orientations: propertyRowOrientations,
  sizes: propertyRowSizes,
  slots: propertyRowSlots,
  states: propertyRowStates,
  visualArchetypes: propertyRowVisualArchetypes,
} satisfies PropertyRowContract
