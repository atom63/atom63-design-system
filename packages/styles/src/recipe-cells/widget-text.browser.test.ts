// WidgetText's golden cells (packages/design/generated/widget-text.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/widgets/primitives/widget-text.css'
import table from '../../../design/generated/widget-text.cells.json'
import binding from '../../../ui-react/src/widgets/primitives/widget-text.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** WidgetText as the web binding draws a cell: one text element in its tone. */
function draw(id: string): Promise<Drawn> {
  const [tone] = id.split('/')
  const root = document.createElement('p')
  root.className = 'a63-WidgetText'
  root.dataset.tone = tone
  root.textContent = 'Updated just now'
  const probe = document.createElement('i')
  root.append(probe)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root }, probes: { root: probe } })
}

describe('WidgetText golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 0 })
})
