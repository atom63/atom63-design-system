// Spot's golden cells (packages/design/generated/spot.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/spot.cells.json'
import binding from '../../../ui-react/src/components/spot/spot.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A Spot as the web binding draws a cell: the plate in the cell's aspect and plate, one shape in the cell's hue, and the mark. */
function draw(id: string): Promise<Drawn> {
  const [aspect, plate, hue] = id.split('/')
  const root = document.createElement('div')
  root.className = 'a63-Spot'
  Object.assign(root.dataset, { slot: 'spot', aspect, plate, composition: 'orbit' })
  const shapes = document.createElement('div')
  shapes.className = 'a63-Spot-shapes'
  const shape = document.createElement('div')
  shape.className = 'a63-Spot-shape'
  Object.assign(shape.dataset, { slot: 'spot-shape', hue, shape: '1' })
  shapes.append(shape)
  const mark = document.createElement('div')
  mark.className = 'a63-Spot-mark'
  mark.dataset.slot = 'spot-mark'
  root.append(shapes, mark)
  const elements: Record<string, HTMLElement> = { root, shape, mark }
  const probes: Record<string, HTMLElement> = {}
  for (const [name, node] of Object.entries(elements)) {
    probes[name] = document.createElement('i')
    node.append(probes[name])
  }
  host.replaceChildren(root)
  return Promise.resolve({ elements, probes })
}

describe('Spot golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 10 })
})
