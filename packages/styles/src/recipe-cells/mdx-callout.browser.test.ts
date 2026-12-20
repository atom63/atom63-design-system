// MdxCallout's golden cells (packages/design/generated/mdx-callout.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/callout/callout.css'
import table from '../../../design/generated/mdx-callout.cells.json'
import binding from '../../../mdx/src/blocks/callout/callout.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A callout with structure as the web binding draws a cell: its tone from the cell id. */
function draw(id: string): Promise<Drawn> {
  const [tone] = id.split('/')
  const root = document.createElement('div')
  root.className = 'callout'
  root.dataset.tone = tone
  const row = document.createElement('div')
  row.className = 'mdx-callout-row'
  const icon = document.createElement('div')
  icon.className = 'mdx-callout-icon'
  icon.textContent = '!'
  const content = document.createElement('div')
  content.className = 'mdx-callout-content'
  const title = document.createElement('div')
  title.className = 'mdx-callout-title'
  title.textContent = 'Heads up'
  const body = document.createElement('div')
  body.className = 'mdx-callout-body'
  body.textContent = 'Check the consumer stylesheet first.'
  const actions = document.createElement('div')
  actions.className = 'mdx-callout-actions'
  content.append(title, body, actions)
  row.append(icon, content)
  const probe = document.createElement('i')
  root.append(row, probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, row, icon, content, title, body, 'titled-body': body, actions },
    probes: { root: probe },
  })
}

describe('MdxCallout golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 20 })
})
