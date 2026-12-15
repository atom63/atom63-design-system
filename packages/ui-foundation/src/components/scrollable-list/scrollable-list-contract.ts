// Generated from the `contract` block of packages/design/components/scrollable-list/component.json
// (through packages/ui-foundation/contracts/components/scrollable-list.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const scrollableListLayouts = ['scroll', 'wrap'] as const
export const scrollableListOptions = ['mask', 'chevrons', 'draggable', 'column-aligned'] as const
export const scrollableListStates = [
  'rest',
  'can-scroll-start',
  'can-scroll-end',
  'dragging',
  'disabled',
] as const
export const scrollableListSlots = [
  'scrollable-list',
  'scrollable-list-frame',
  'scrollable-list-content',
  'scrollable-list-control',
] as const
export const scrollableListVisualArchetypes = [
  'action',
  'range',
] as const satisfies readonly VisualArchetypeId[]

export type ScrollableListLayout = (typeof scrollableListLayouts)[number]
export type ScrollableListOption = (typeof scrollableListOptions)[number]
export type ScrollableListState = (typeof scrollableListStates)[number]
export type ScrollableListSlot = (typeof scrollableListSlots)[number]
export type ScrollableListVisualArchetype = (typeof scrollableListVisualArchetypes)[number]

/** Earlier names of ScrollableListState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const scrollableListStateAliases = { idle: 'rest' } as const satisfies Record<
  string,
  ScrollableListState
>

/** @deprecated An earlier name of a value of ScrollableListState; use the value scrollableListStateAliases maps it to. */
export type ScrollableListStateAlias = keyof typeof scrollableListStateAliases

export interface ScrollableListContract {
  defaultLayout: ScrollableListLayout
  layouts: readonly ScrollableListLayout[]
  options: readonly ScrollableListOption[]
  states: readonly ScrollableListState[]
  slots: readonly ScrollableListSlot[]
  visualArchetypes: readonly ScrollableListVisualArchetype[]
}

export const scrollableListContract = {
  defaultLayout: 'scroll',
  layouts: scrollableListLayouts,
  options: scrollableListOptions,
  states: scrollableListStates,
  slots: scrollableListSlots,
  visualArchetypes: scrollableListVisualArchetypes,
} satisfies ScrollableListContract
