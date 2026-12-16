// Stat's golden cells (packages/design/generated/stat.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/stat.cells.json'
import binding from '../../../ui-react/src/components/stat/stat.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A Stat as the web binding draws a cell: its label, value and change in the cell's tone, with the comparison. */
function draw(id: string): Promise<Drawn> {
  const [tone] = id.split('/')
  const root = document.createElement('dl')
  root.className = 'a63-Stat'
  const label = document.createElement('dt')
  label.className = 'a63-Stat-label'
  label.textContent = 'Revenue'
  const value = document.createElement('dd')
  value.className = 'a63-Stat-value'
  value.textContent = '$12,400'
  const change = document.createElement('dd')
  change.className = 'a63-Stat-change'
  change.dataset.tone = tone
  change.textContent = '+4.2%'
  const comparison = document.createElement('span')
  comparison.className = 'a63-Stat-comparison'
  comparison.textContent = 'vs last month'
  change.append(comparison)
  const probe = document.createElement('i')
  root.append(label, value, change, probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, label, value, change, comparison },
    probes: { root: probe },
  })
}

describe('Stat golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 3 })
})
