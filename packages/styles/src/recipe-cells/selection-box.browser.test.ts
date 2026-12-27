// SelectionBox's golden cells (packages/design/generated/selection-box.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/desktop/selection/selection-box.css'
import table from '../../../design/generated/selection-box.cells.json'
import binding from '../../../ui-react/src/desktop/selection/selection-box.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A SelectionBox as the web binding draws its one cell: a drag in progress. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-SelectionBox'
  const probe = document.createElement('i')
  root.append(probe)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root }, probes: { root: probe } })
}

describe('SelectionBox golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1 })
})
