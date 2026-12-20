// Generated from the `contract` block of packages/design/components/widget-type/component.json
// (through packages/ui-foundation/contracts/components/widget-type.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The widget type ramp and body insets, in widget units.

export const widgetTypeRoles = [
  'chrome',
  'label',
  'body',
  'name',
  'title',
  'headline',
  'stat',
  'display',
  'display-compact',
] as const
export const widgetTypeSizes = ['small', 'medium', 'large'] as const
export const widgetTypeSlots = [] as const
export const widgetTypeVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type WidgetTypeRole = (typeof widgetTypeRoles)[number]
export type WidgetTypeSize = (typeof widgetTypeSizes)[number]
export type WidgetTypeSlot = (typeof widgetTypeSlots)[number]
export type WidgetTypeVisualArchetype = (typeof widgetTypeVisualArchetypes)[number]

export interface WidgetTypeContract {
  defaultRole: WidgetTypeRole
  defaultSize: WidgetTypeSize
  roles: readonly WidgetTypeRole[]
  sizes: readonly WidgetTypeSize[]
  slots: readonly WidgetTypeSlot[]
  visualArchetypes: readonly WidgetTypeVisualArchetype[]
}

export const widgetTypeContract = {
  defaultRole: 'body',
  defaultSize: 'medium',
  roles: widgetTypeRoles,
  sizes: widgetTypeSizes,
  slots: widgetTypeSlots,
  visualArchetypes: widgetTypeVisualArchetypes,
} satisfies WidgetTypeContract
