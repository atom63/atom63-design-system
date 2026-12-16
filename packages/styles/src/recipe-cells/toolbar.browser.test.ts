// Toolbar's golden cells (packages/design/generated/toolbar.cells.json) against Chromium; see
// ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/toolbar.cells.json'
import binding from '../../../ui-react/src/components/toolbar/toolbar.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A Toolbar as the web binding draws a cell: a group, then the hairline, turned across the
 * toolbar as Base UI turns it. Its states belong to its Buttons, which Button's cells check.
 */
function draw(id: string): Promise<Drawn> {
  const [orientation] = id.split('/')
  const root = document.createElement('div')
  root.className = 'a63-Toolbar'
  root.setAttribute('role', 'toolbar')
  root.dataset.orientation = orientation
  const group = document.createElement('div')
  group.className = 'a63-Toolbar-group'
  group.dataset.orientation = orientation
  const separator = document.createElement('div')
  separator.className = 'a63-Separator a63-Toolbar-separator'
  separator.dataset.orientation = orientation === 'horizontal' ? 'vertical' : 'horizontal'
  const probe = document.createElement('i')
  root.append(group, separator, probe)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, group, separator }, probes: { root: probe } })
}

describe('Toolbar golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 2 })
})
