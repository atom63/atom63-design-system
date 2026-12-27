// The widget type ramp's golden cells (packages/design/generated/widget-type.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/widgets/layout/widget-units.css'
import table from '../../../design/generated/widget-type.cells.json'
import binding from '../../../ui-react/src/widgets/layout/widget-units.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * The type ramp as the web binding draws a cell: text in its role and footprint classes inside
 * a body inset in its own footprint, beside a chrome icon.
 */
function draw(id: string): Promise<Drawn> {
  const [role, size, insetSize] = id.split('/')
  const inset = document.createElement('div')
  inset.className = `a63-WidgetInset a63-WidgetInset-${insetSize}`
  const root = document.createElement('p')
  root.className = `a63-WidgetType a63-WidgetType-${role} a63-WidgetType-${size}`
  root.textContent = 'Sunny'
  const chromeIcon = document.createElement('span')
  chromeIcon.className = 'a63-WidgetChromeIcon'
  inset.append(chromeIcon, root)
  const probes = {
    root: document.createElement('i'),
    inset: document.createElement('i'),
    'chrome-icon': document.createElement('i'),
  }
  chromeIcon.append(probes['chrome-icon'])
  root.append(probes.root)
  inset.append(probes.inset)
  host.replaceChildren(inset)
  return Promise.resolve({ elements: { root, inset, 'chrome-icon': chromeIcon }, probes })
}

describe('Widget type ramp golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 13 })
})
