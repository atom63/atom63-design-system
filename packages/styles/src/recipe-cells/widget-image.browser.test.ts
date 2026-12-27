// WidgetImage's golden cells (packages/design/generated/widget-image.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/widgets/layout/widget-layout.css'
import table from '../../../design/generated/widget-image.cells.json'
import binding from '../../../ui-react/src/widgets/layout/widget-layout.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** WidgetImage as the web binding draws a cell: the picture box, and the empty box drawn when there is no picture. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-WidgetImage'
  const empty = document.createElement('div')
  empty.className = 'a63-WidgetImage-empty'
  empty.textContent = 'No image'
  host.replaceChildren(root, empty)
  return Promise.resolve({ elements: { root, empty }, probes: {} })
}

describe('WidgetImage golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1 })
})
