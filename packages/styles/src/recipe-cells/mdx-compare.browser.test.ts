// MdxCompare's golden cells (packages/design/generated/mdx-compare.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/compare/compare.css'
import table from '../../../design/generated/mdx-compare.cells.json'
import binding from '../../../mdx/src/blocks/compare/compare.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The comparison as the web binding draws a cell: the frame, its header and the items grid. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'mdx-compare-frame'
  const header = document.createElement('div')
  header.className = 'mdx-compare-header'
  const title = document.createElement('div')
  title.className = 'mdx-compare-title'
  title.textContent = 'Before and after'
  const description = document.createElement('div')
  description.className = 'mdx-compare-description'
  description.textContent = 'What changes when values come from the system.'
  header.append(title, description)
  const items = document.createElement('div')
  items.className = 'mdx-compare-items'
  items.style.display = 'grid'
  root.append(header, items)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, header, title, description, items }, probes: {} })
}

describe('MdxCompare golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 3 })
})
