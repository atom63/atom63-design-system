// Generated from the `contract` block of packages/design/components/toggle-group/component.json
// (through packages/ui-foundation/contracts/components/toggle-group.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'
import {
  type ToggleSize,
  toggleSizes,
  type ToggleTone,
  toggleTones,
} from '../toggle/toggle-contract'

// `segmented` (default) welds the items into one bar; `pills` draws each item as a separate filled
// capsule with a gap, for filter rows such as Playlists / Artists / Albums; `ghost` leaves the items
// as plain text and gives only the selected one a soft fill, for quiet filters in a toolbar such as
// All / Read / Unread.

export const toggleGroupVariants = ['segmented', 'pills', 'ghost'] as const
export const toggleGroupOrientations = ['horizontal', 'vertical'] as const
export const toggleGroupSelectionModes = ['single', 'multiple'] as const
export const toggleGroupStates = ['rest', 'hover', 'focus-visible', 'selected', 'disabled'] as const
export const toggleGroupSlots = [
  'toggle-group',
  'toggle-group-item',
  'toggle-group-separator',
] as const
export const toggleGroupTokenSlots = [
  'segment.gap',
  'segment.radius',
  'segment.background',
  'segment.gloss',
  'segment.trackBorder',
  'segment.seam',
  'segment.selectedBackground',
  'segment.selectedForeground',
  'segment.selectedGloss',
  'segment.selectedShadow',
  'segment.primaryBackground',
  'segment.primaryForeground',
  'segment.primaryShadow',
] as const
export const toggleGroupVisualArchetypes = [
  'toggle',
  'segment',
] as const satisfies readonly VisualArchetypeId[]

export type ToggleGroupVariant = (typeof toggleGroupVariants)[number]
export type ToggleGroupOrientation = (typeof toggleGroupOrientations)[number]
export type ToggleGroupSelectionMode = (typeof toggleGroupSelectionModes)[number]
export type ToggleGroupState = (typeof toggleGroupStates)[number]
export type ToggleGroupSlot = (typeof toggleGroupSlots)[number]
export type ToggleGroupTokenSlot = (typeof toggleGroupTokenSlots)[number]
export type ToggleGroupVisualArchetype = (typeof toggleGroupVisualArchetypes)[number]

/** Earlier names of ToggleGroupState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const toggleGroupStateAliases = { focus: 'focus-visible' } as const satisfies Record<
  string,
  ToggleGroupState
>

/** @deprecated An earlier name of a value of ToggleGroupState; use the value toggleGroupStateAliases maps it to. */
export type ToggleGroupStateAlias = keyof typeof toggleGroupStateAliases

export interface ToggleGroupContract {
  defaultVariant: ToggleGroupVariant
  defaultOrientation: ToggleGroupOrientation
  defaultSelectionMode: ToggleGroupSelectionMode
  defaultSize: ToggleSize
  defaultTone: ToggleTone
  sizes: readonly ToggleSize[]
  tones: readonly ToggleTone[]
  variants: readonly ToggleGroupVariant[]
  orientations: readonly ToggleGroupOrientation[]
  selectionModes: readonly ToggleGroupSelectionMode[]
  slots: readonly ToggleGroupSlot[]
  states: readonly ToggleGroupState[]
  tokenSlots: readonly ToggleGroupTokenSlot[]
  visualArchetypes: readonly ToggleGroupVisualArchetype[]
}

export const toggleGroupContract = {
  defaultVariant: 'segmented',
  defaultOrientation: 'horizontal',
  defaultSelectionMode: 'single',
  defaultSize: 'md',
  defaultTone: 'neutral',
  sizes: toggleSizes,
  tones: toggleTones,
  variants: toggleGroupVariants,
  orientations: toggleGroupOrientations,
  selectionModes: toggleGroupSelectionModes,
  slots: toggleGroupSlots,
  states: toggleGroupStates,
  tokenSlots: toggleGroupTokenSlots,
  visualArchetypes: toggleGroupVisualArchetypes,
} satisfies ToggleGroupContract
