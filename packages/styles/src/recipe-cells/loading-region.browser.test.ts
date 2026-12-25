// LoadingRegion's golden cells (packages/design/generated/loading-region.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/loading-region.cells.json'
import binding from '../../../ui-react/src/components/loading-region/loading-region.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A LoadingRegion as the web binding draws a cell: loading, or holding its content. */
function draw(id: string): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-LoadingRegion'
  root.dataset.slot = 'loading-region'
  if (id.includes('loading')) root.dataset.loading = ''
  const probe = document.createElement('i')
  root.append(probe)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root }, probes: { root: probe } })
}

describe('LoadingRegion golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1 })
})
