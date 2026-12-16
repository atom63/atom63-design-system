// Chart's golden cells (packages/design/generated/chart.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/chart.cells.json'
import binding from '../../../ui-react/src/components/chart/chart.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const SVG = 'http://www.w3.org/2000/svg'

/**
 * A Chart as the web binding draws a cell: the figure in the cell's size and layout, its legend
 * with a line swatch, both axes, and the plot with its marks (a gridline, the baseline, the
 * current band and guide, a bar, a line and an area of series 1) and its dot and tooltip, then
 * the empty message. The plot's focus is forced. SVG marks are read as the elements they are.
 */
async function draw(id: string): Promise<Drawn> {
  const [size, layout, state] = id.split('/')
  const html = (tag: string, className: string) => {
    const node = document.createElement(tag)
    node.className = className
    return node
  }
  const svg = (tag: string, className: string) => {
    const node = document.createElementNS(SVG, tag)
    node.setAttribute('class', className)
    return node
  }
  const root = html('figure', 'a63-Chart')
  root.dataset.size = size
  root.dataset.layout = layout
  if (state === 'empty') root.dataset.empty = ''
  const probe = document.createElement('i')
  const legend = html('ul', 'a63-Chart-legend')
  const swatch = svg('svg', 'a63-Chart-swatch')
  swatch.dataset.color = '1'
  const swatchLine = svg('line', 'a63-Chart-line')
  swatch.append(swatchLine)
  legend.append(swatch)
  const yAxis = html('div', 'a63-Chart-y-axis')
  const plot = html('div', 'a63-Chart-plot')
  plot.tabIndex = 0
  const marks = svg('svg', 'a63-Chart-marks')
  const grid = svg('line', 'a63-Chart-grid')
  const baseline = svg('line', 'a63-Chart-baseline')
  const band = svg('rect', 'a63-Chart-band')
  const guide = svg('line', 'a63-Chart-guide')
  const series = svg('g', 'a63-Chart-series')
  series.dataset.color = '1'
  const bar = svg('rect', 'a63-Chart-bar')
  const area = svg('path', 'a63-Chart-area')
  const line = svg('path', 'a63-Chart-line')
  series.append(bar, area, line)
  marks.append(grid, baseline, band, guide, series)
  const dot = html('span', 'a63-Chart-dot')
  dot.dataset.color = '1'
  const tooltip = html('div', 'a63-Chart-tooltip')
  const tooltipTitle = html('div', 'a63-Chart-tooltip-title')
  const tooltipLabel = html('span', 'a63-Chart-tooltip-label')
  const tooltipValue = html('span', 'a63-Chart-tooltip-value')
  tooltip.append(tooltipTitle, tooltipLabel, tooltipValue)
  const empty = html('p', 'a63-Chart-empty')
  plot.append(marks, dot, tooltip, empty)
  const xAxis = html('div', 'a63-Chart-x-axis')
  root.append(probe, legend, yAxis, plot, xAxis)
  host.replaceChildren(root)
  if (state === 'focus-visible') await force(plot, ['focus', 'focus-visible'])
  const asElement = (node: Element) => node as HTMLElement
  return {
    elements: {
      root,
      legend,
      'y-axis': yAxis,
      plot,
      grid: asElement(grid),
      baseline: asElement(baseline),
      band: asElement(band),
      guide: asElement(guide),
      bar: asElement(bar),
      line: asElement(line),
      'swatch-line': asElement(swatchLine),
      area: asElement(area),
      dot,
      tooltip,
      'tooltip-title': tooltipTitle,
      'tooltip-label': tooltipLabel,
      'tooltip-value': tooltipValue,
      'x-axis': xAxis,
      empty,
    },
    probes: { root: probe },
  }
}

describe('Chart golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 40 })
})
