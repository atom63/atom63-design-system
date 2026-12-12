// Kbd's golden cells (packages/design/generated/kbd.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/kbd.cells.json'
import binding from '../../../ui-react/src/components/kbd/kbd.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A Kbd as the web binding draws a cell: a cap with a glyph, in a group of caps. */
function draw(id: string): Promise<Drawn> {
  const [size] = id.split('/')
  const group = document.createElement('div')
  group.className = 'a63-KbdGroup'
  group.dataset.slot = 'kbd-group'
  const root = document.createElement('kbd')
  root.className = 'a63-Kbd'
  Object.assign(root.dataset, { slot: 'kbd', size })
  const glyph = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const probe = document.createElement('i')
  root.append(glyph, 'K', probe)
  group.append(root)
  host.replaceChildren(group)
  return Promise.resolve({
    elements: { root, glyph: glyph as unknown as HTMLElement, group },
    probes: { root: probe },
  })
}

describe('Kbd golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 2 })
})
