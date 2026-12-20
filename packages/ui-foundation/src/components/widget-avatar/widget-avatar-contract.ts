// Generated from the `contract` block of packages/design/components/widget-avatar/component.json
// (through packages/ui-foundation/contracts/components/widget-avatar.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A person in a widget: a sized Avatar with presence, busy and shuffle.

export const widgetAvatarSizes = ['sm', 'md', 'lg', 'xl'] as const
export const widgetAvatarSlots = ['widget-avatar', 'widget-avatar-status'] as const
export const widgetAvatarStates = ['rest', 'hover', 'focus-visible', 'busy', 'outlined'] as const
export const widgetAvatarVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type WidgetAvatarSize = (typeof widgetAvatarSizes)[number]
export type WidgetAvatarSlot = (typeof widgetAvatarSlots)[number]
export type WidgetAvatarState = (typeof widgetAvatarStates)[number]
export type WidgetAvatarVisualArchetype = (typeof widgetAvatarVisualArchetypes)[number]

export interface WidgetAvatarContract {
  defaultSize: WidgetAvatarSize
  sizes: readonly WidgetAvatarSize[]
  slots: readonly WidgetAvatarSlot[]
  states: readonly WidgetAvatarState[]
  visualArchetypes: readonly WidgetAvatarVisualArchetype[]
}

export const widgetAvatarContract = {
  defaultSize: 'md',
  sizes: widgetAvatarSizes,
  slots: widgetAvatarSlots,
  states: widgetAvatarStates,
  visualArchetypes: widgetAvatarVisualArchetypes,
} satisfies WidgetAvatarContract
