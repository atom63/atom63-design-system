// Skeleton's golden cells (packages/design/generated/skeleton.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/skeleton.cells.json'
import binding from '../../../ui-react/src/components/skeleton/skeleton.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The Skeleton as the web binding draws a cell. Its states change only the shimmer, which the cells leave out. */
function draw(id: string): Promise<Drawn> {
  const [shape, tone] = id.split('/')
  const root = document.createElement('div')
  root.className = 'a63-Skeleton'
  Object.assign(root.dataset, { slot: 'skeleton', shape, tone })
  root.style.width = '120px'
  root.style.height = '40px'
  const probe = document.createElement('i')
  root.append(probe)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root }, probes: { root: probe } })
}

describe('Skeleton golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 10 })
})
