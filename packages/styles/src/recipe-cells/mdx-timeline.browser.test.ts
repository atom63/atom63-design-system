// MdxTimeline's golden cells (packages/design/generated/mdx-timeline.cells.json) against
// Chromium; see ./cells.ts. A `…@cq-md` cell sits in a query container at the md step.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/timeline/timeline.css'
import table from '../../../design/generated/mdx-timeline.cells.json'
import binding from '../../../mdx/src/blocks/timeline/timeline.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** One event as the web binding draws a cell: the date, the dot, then the body. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'mdx-timeline'
  const item = document.createElement('li')
  item.className = 'mdx-timeline-item'
  const date = document.createElement('div')
  date.className = 'mdx-timeline-date'
  date.textContent = '2024'
  const dot = document.createElement('span')
  dot.className = 'mdx-timeline-dot'
  const body = document.createElement('div')
  body.textContent = 'Shipped the first beta'
  const probe = document.createElement('i')
  item.append(date, dot, body, probe)
  root.append(item)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, item, date, dot }, probes: { item: probe } })
}

describe('MdxTimeline golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 15 })
})
