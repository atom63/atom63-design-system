// Image's golden cells (packages/design/generated/image.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/media/image.css'
import table from '../../../design/generated/image.cells.json'
import binding from '../../../ui-react/src/media/image.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The Image container as the web binding draws a cell; its edge is the ::after. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-Image'
  root.dataset.slot = 'image'
  root.style.position = 'relative'
  root.style.inlineSize = '64px'
  root.style.blockSize = '64px'
  host.replaceChildren(root)
  return Promise.resolve({
    elements: {},
    probes: {},
    pseudos: { edge: { element: root, pseudo: '::after' } },
  })
}

describe('Image golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1 })
})
