// MediaFrame's golden cells (packages/design/generated/media-frame.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/media-frame.cells.json'
import binding from '../../../ui-react/src/components/media-frame/media-frame.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A MediaFrame as the web binding draws a cell, its edge the ::after. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-MediaFrame'
  root.dataset.slot = 'media-frame'
  root.style.setProperty('--media-frame-ratio', '1.5')
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root },
    probes: {},
    pseudos: { edge: { element: root, pseudo: '::after' } },
  })
}

describe('MediaFrame golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1 })
})
