// ChatApproval's golden cells (packages/design/generated/chat-approval.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/chat-approval.cells.json'
import binding from '../../../ui-react/src/components/chat-approval/chat-approval.binding.json'
import { checkCells, host, type Drawn } from './cells'

const PARTS = [
  'header',
  'icon',
  'title',
  'description',
  'actions',
  'result',
  'result-icon',
] as const

/** A ChatApproval as the web binding draws a cell: every part, in the cell's status. */
function draw(id: string): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-ChatApproval'
  root.dataset.slot = 'chat-approval'
  const [size, status] = id.split('/')
  root.dataset.size = size
  if (status !== 'rest') root.dataset.status = status
  const elements: Record<string, HTMLElement> = { root }
  const probes: Record<string, HTMLElement> = { root: document.createElement('i') }
  root.append(probes.root)
  for (const part of PARTS) {
    const element = document.createElement('div')
    element.className = `a63-ChatApproval-${part}`
    elements[part] = element
    probes[part] = document.createElement('i')
    element.append(probes[part])
    root.append(element)
  }
  host.replaceChildren(root)
  return Promise.resolve({ elements, probes })
}

describe('ChatApproval golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
