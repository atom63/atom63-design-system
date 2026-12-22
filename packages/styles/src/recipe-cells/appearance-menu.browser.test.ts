// AppearanceMenu's golden cells (packages/design/generated/appearance-menu.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/appearance-menu.cells.json'
import binding from '../../../ui-react/src/theme/appearance/appearance-menu.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * An AppearanceMenu as the web binding draws a cell: the fixed flyout, and in it the Frame, its
 * panel with the header (and its close button) and the panel body; the trigger's shortcut stands
 * beside it. The viewport step comes from the cell id (`rest@sm`).
 */
function draw(): Promise<Drawn> {
  const el = (className: string, tag = 'div') => {
    const made = document.createElement(tag)
    made.className = className
    return made
  }
  const root = el('a63-AppearanceMenu')
  root.style.position = 'fixed'
  const frame = el('a63-AppearanceMenu-frame')
  const panel = el('a63-AppearanceMenu-panel')
  const header = el('a63-AppearanceMenu-header')
  const close = el('a63-AppearanceMenu-close', 'button')
  header.append(close)
  const body = el('a63-AppearanceMenu-body')
  panel.append(header, body)
  frame.append(panel)
  root.append(frame)
  const shortcut = el('a63-AppearanceMenu-trigger-shortcut', 'kbd')
  host.replaceChildren(root, shortcut)
  return Promise.resolve({
    elements: { root, frame, panel, header, close, body, 'trigger-shortcut': shortcut },
    probes: {},
  })
}

describe('AppearanceMenu golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 2 })
})
