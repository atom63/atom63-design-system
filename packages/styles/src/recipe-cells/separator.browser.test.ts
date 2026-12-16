// Separator's golden cells (packages/design/generated/separator.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/separator.cells.json'
import binding from '../../../ui-react/src/components/separator/separator.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The Separator as the web binding draws a cell, in a row that stretches a vertical rule. */
function draw(id: string): Promise<Drawn> {
  const [variant, orientation] = id.split('/')
  const row = document.createElement('div')
  row.style.display = 'flex'
  row.style.width = '160px'
  row.style.height = '40px'
  const root = document.createElement('div')
  root.className = 'a63-Separator'
  Object.assign(root.dataset, { slot: 'separator', variant, orientation })
  const probe = document.createElement('i')
  root.append(probe)
  row.append(root)
  host.replaceChildren(row)
  return Promise.resolve({ elements: { root }, probes: { root: probe } })
}

describe('Separator golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
