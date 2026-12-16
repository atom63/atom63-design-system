// Generated from the `contract` block of packages/design/components/chart/component.json
// (through packages/ui-foundation/contracts/components/chart.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A small dashboard chart: a line, area or bar chart of a few numeric series over a categorical
// axis. The series take their colours from --a63-chart-1..5, which keep apart from the brand on
// every brand.

// line draws each series as a line; area adds a light fill under it; bar draws a bar per series in
// each category, grouped side by side or stacked.
export const chartTypes = ['line', 'area', 'bar'] as const
// The height of the plot: sm for a compact card, md for a chart that leads a section. The width
// follows the container.
export const chartSizes = ['sm', 'md'] as const
// The chart series colour a series takes, --a63-chart-<n>. Series take 1 to 5 in order unless a
// series names its own.
export const chartColors = [1, 2, 3, 4, 5] as const
// How several bar or area series share a category: grouped draws them side by side (bar) or over
// each other (area); stacked piles them on each other. Line charts are always grouped.
export const chartLayouts = ['grouped', 'stacked'] as const
// current is a category picked by the pointer or the arrow keys, which shows its values in the
// tooltip; focus-visible is the plot with keyboard focus, which draws the focus ring; empty is a
// chart with no categories or no series, which shows the empty message instead of a plot.
export const chartStates = ['rest', 'current', 'focus-visible', 'empty'] as const
export const chartSlots = [
  'chart',
  'chart-legend',
  'chart-plot',
  'chart-y-axis',
  'chart-x-axis',
  'chart-tooltip',
  'chart-table',
  'chart-table-toggle',
  'chart-empty',
] as const
export const chartVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]

export type ChartType = (typeof chartTypes)[number]
export type ChartSize = (typeof chartSizes)[number]
export type ChartColor = (typeof chartColors)[number]
export type ChartLayout = (typeof chartLayouts)[number]
export type ChartState = (typeof chartStates)[number]
export type ChartSlot = (typeof chartSlots)[number]
export type ChartVisualArchetype = (typeof chartVisualArchetypes)[number]

export interface ChartContract {
  defaultType: ChartType
  defaultSize: ChartSize
  defaultLayout: ChartLayout
  types: readonly ChartType[]
  sizes: readonly ChartSize[]
  layouts: readonly ChartLayout[]
  colors: readonly ChartColor[]
  slots: readonly ChartSlot[]
  states: readonly ChartState[]
  visualArchetypes: readonly ChartVisualArchetype[]
}

export const chartContract = {
  defaultType: 'line',
  defaultSize: 'md',
  defaultLayout: 'grouped',
  types: chartTypes,
  sizes: chartSizes,
  layouts: chartLayouts,
  colors: chartColors,
  slots: chartSlots,
  states: chartStates,
  visualArchetypes: chartVisualArchetypes,
} satisfies ChartContract
