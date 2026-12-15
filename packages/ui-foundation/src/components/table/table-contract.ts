// Generated from the `contract` block of packages/design/components/table/component.json
// (through packages/ui-foundation/contracts/components/table.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The tabular-data set: a horizontally scrollable container around a semantic <table>. The container
// takes size (md/sm) and variant (default/plain); TableHead and TableCell can pin to the start or
// end edge. The DS recipe reads these off data-size / data-variant / data-sticky. The container also
// takes tone (neutral/accent, data-tone), which colours selected rows: neutral is the muted fill
// with primary text, accent the opt-in primary wash with accent text. Sorting is controlled and
// data-agnostic: Table takes sort and onSortChange, and a TableHead with a sortKey renders a button
// with a direction icon and carries aria-sort while its column is sorted; the caller sorts the rows.
// A body cell takes emphasis (strong/muted, data-emphasis): strong draws a row's key column, such as
// a name, at the medium weight; muted draws secondary cells, such as a date, in secondary text.

export const tableVariants = ['default', 'plain'] as const
export const tableSizes = ['md', 'sm'] as const
export const tableTones = ['neutral', 'accent'] as const
export const tableStickyEdges = ['start', 'end'] as const
// How a head or body cell aligns its content. start is the default; end aligns the content to the
// inline end with tabular figures, for numbers and money, so digits line up.
export const tableAligns = ['start', 'end'] as const
// How much a body cell stands out: `strong` is a row's key column (a name or title) at the medium
// weight; `muted` is a secondary value (a date, an id) in secondary text. Leave it unset for
// ordinary cells.
export const tableEmphasisLevels = ['strong', 'muted'] as const
export const tableStates = [
  'rest',
  'row-hover',
  'row-selected',
  'sort-ascending',
  'sort-descending',
] as const
export const tableSlots = [
  'table-container',
  'table',
  'table-header',
  'table-body',
  'table-footer',
  'table-row',
  'table-head',
  'table-cell',
  'table-caption',
  'table-sort-button',
] as const
export const tableVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]

export type TableVariant = (typeof tableVariants)[number]
export type TableSize = (typeof tableSizes)[number]
export type TableTone = (typeof tableTones)[number]
export type TableStickyEdge = (typeof tableStickyEdges)[number]
export type TableAlign = (typeof tableAligns)[number]
export type TableEmphasisLevel = (typeof tableEmphasisLevels)[number]
export type TableState = (typeof tableStates)[number]
export type TableSlot = (typeof tableSlots)[number]
export type TableVisualArchetype = (typeof tableVisualArchetypes)[number]

/** Earlier names of TableSize values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const tableSizeAliases = { default: 'md' } as const satisfies Record<string, TableSize>

/** @deprecated An earlier name of a value of TableSize; use the value tableSizeAliases maps it to. */
export type TableSizeAlias = keyof typeof tableSizeAliases

export interface TableContract {
  defaultVariant: TableVariant
  defaultSize: TableSize
  defaultTone: TableTone
  variants: readonly TableVariant[]
  sizes: readonly TableSize[]
  stickyEdges: readonly TableStickyEdge[]
  aligns: readonly TableAlign[]
  emphasisLevels: readonly TableEmphasisLevel[]
  states: readonly TableState[]
  slots: readonly TableSlot[]
  visualArchetypes: readonly TableVisualArchetype[]
  tones: readonly TableTone[]
}

export const tableContract = {
  defaultVariant: 'default',
  defaultSize: 'md',
  defaultTone: 'neutral',
  variants: tableVariants,
  sizes: tableSizes,
  stickyEdges: tableStickyEdges,
  aligns: tableAligns,
  emphasisLevels: tableEmphasisLevels,
  states: tableStates,
  slots: tableSlots,
  visualArchetypes: tableVisualArchetypes,
  tones: tableTones,
} satisfies TableContract
