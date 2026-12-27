// ChatStatus's golden cells (packages/design/generated/chat-status.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/chat-status.cells.json'
import binding from '../../../ui-react/src/components/chat-status/chat-status.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A ChatStatus as the web binding draws a cell: the icon, the words and the time. */
function draw(id: string): Promise<Drawn> {
  const [size, status] = id.split('/')
  const el = (className: string, slot: string, text = '') => {
    const element = document.createElement('span')
    element.className = className
    element.dataset.slot = slot
    element.textContent = text
    return element
  }
  const root = el('a63-ChatStatus', 'chat-status')
  Object.assign(root.dataset, { size, status })
  const icon = el('a63-ChatStatus-icon', 'chat-status-icon')
  const elapsed = el('a63-ChatStatus-elapsed', 'chat-status-elapsed', '8s')
  const probe = document.createElement('i')
  root.append(icon, el('a63-ChatStatus-label', 'chat-status-label', 'Reading'), elapsed, probe)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, icon, elapsed }, probes: { root: probe } })
}

describe('ChatStatus golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 10 })
})
