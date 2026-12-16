// ArtPlate's golden cells (packages/design/generated/art-plate.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/art-plate.cells.json'
import binding from '../../../ui-react/src/components/art-plate/art-plate.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** An ArtPlate as the web binding draws a cell: the plate in the cell's size, tone and veil, with its picture and content. */
function draw(id: string): Promise<Drawn> {
  const [size, tone, veil] = id.split('/')
  const root = document.createElement('section')
  root.className = 'a63-ArtPlate'
  Object.assign(root.dataset, { slot: 'art-plate', size, tone, veil, safeArea: 'top' })
  const elements: Record<string, HTMLElement> = { root }
  for (const part of ['image', 'content']) {
    const node = document.createElement('div')
    node.className = `a63-ArtPlate-${part}`
    node.dataset.slot = `art-plate-${part}`
    elements[part] = node
    root.append(node)
  }
  const probes: Record<string, HTMLElement> = {}
  for (const [name, node] of Object.entries(elements)) {
    probes[name] = document.createElement('i')
    node.append(probes[name])
  }
  host.replaceChildren(root)
  return Promise.resolve({ elements, probes })
}

describe('ArtPlate golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
