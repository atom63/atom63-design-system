// MdxStatCard's golden cells (packages/design/generated/mdx-stat-card.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/stat-card/stat-card.css'
import table from '../../../design/generated/mdx-stat-card.cells.json'
import binding from '../../../mdx/src/blocks/stat-card/stat-card.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The metric card as the web binding draws a cell: the Card, its panel and three lines. */
function draw(id: string): Promise<Drawn> {
  const [trend = 'neutral'] = id.split('/')
  const root = document.createElement('div')
  root.className = 'mdx-stat-card a63-Card'
  const panel = document.createElement('div')
  panel.className = 'mdx-stat-card-panel'
  const label = document.createElement('p')
  label.className = 'mdx-stat-card-label'
  label.textContent = 'Active themes'
  const value = document.createElement('p')
  value.className = 'mdx-stat-card-value'
  value.textContent = '12'
  const change = document.createElement('p')
  change.className = `mdx-stat-card-change mdx-stat-card-change-${trend}`
  change.textContent = '+3'
  panel.append(label, value, change)
  root.append(panel)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, panel, label, value, change }, probes: {} })
}

describe('MdxStatCard golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 3 })
})
