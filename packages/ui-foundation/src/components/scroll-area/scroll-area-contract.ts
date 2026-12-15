// Generated from the `contract` block of packages/design/components/scroll-area/component.json
// (through packages/ui-foundation/contracts/components/scroll-area.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const scrollAreaOrientations = ['vertical', 'horizontal', 'both'] as const
export const scrollAreaOptions = ['scroll-fade', 'scrollbar-gutter', 'show-on-hover'] as const
export const scrollAreaStates = ['rest', 'hover', 'scrolling', 'focus-visible'] as const
export const scrollAreaSlots = [
  'scroll-area',
  'scroll-area-viewport',
  'scroll-area-scrollbar',
  'scroll-area-thumb',
  'scroll-area-corner',
] as const
export const scrollAreaVisualArchetypes = ['range'] as const satisfies readonly VisualArchetypeId[]

export type ScrollAreaOrientation = (typeof scrollAreaOrientations)[number]
export type ScrollAreaOption = (typeof scrollAreaOptions)[number]
export type ScrollAreaState = (typeof scrollAreaStates)[number]
export type ScrollAreaSlot = (typeof scrollAreaSlots)[number]
export type ScrollAreaVisualArchetype = (typeof scrollAreaVisualArchetypes)[number]

/** Earlier names of ScrollAreaState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const scrollAreaStateAliases = { hovering: 'hover', idle: 'rest' } as const satisfies Record<
  string,
  ScrollAreaState
>

/** @deprecated An earlier name of a value of ScrollAreaState; use the value scrollAreaStateAliases maps it to. */
export type ScrollAreaStateAlias = keyof typeof scrollAreaStateAliases

export interface ScrollAreaContract {
  defaultOrientation: ScrollAreaOrientation
  orientations: readonly ScrollAreaOrientation[]
  options: readonly ScrollAreaOption[]
  states: readonly ScrollAreaState[]
  slots: readonly ScrollAreaSlot[]
  visualArchetypes: readonly ScrollAreaVisualArchetype[]
}

export const scrollAreaContract = {
  defaultOrientation: 'both',
  orientations: scrollAreaOrientations,
  options: scrollAreaOptions,
  states: scrollAreaStates,
  slots: scrollAreaSlots,
  visualArchetypes: scrollAreaVisualArchetypes,
} satisfies ScrollAreaContract
