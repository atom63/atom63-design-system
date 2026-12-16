// FeedbackState's golden cells (packages/design/generated/feedback-state.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/feedback-state.cells.json'
import binding from '../../../ui-react/src/components/feedback-state/feedback-state.binding.json'
import { checkCells, host, type Drawn } from './cells'

const PARTS = ['header', 'media', 'title', 'description', 'detail', 'content'] as const

/** A FeedbackState as the web binding draws a cell: every part, at the cell's size and state. */
function draw(id: string): Promise<Drawn> {
  const [size, state] = id.split('/')
  const root = document.createElement('div')
  root.className = 'a63-FeedbackState'
  root.dataset.slot = 'feedback-state'
  root.dataset.size = size
  if (state !== 'rest') root.dataset.state = state
  const elements: Record<string, HTMLElement> = { root }
  const probes: Record<string, HTMLElement> = { root: document.createElement('i') }
  root.append(probes.root)
  for (const part of PARTS) {
    const element = document.createElement('div')
    element.className = `a63-FeedbackState-${part}`
    element.dataset.slot = `feedback-state-${part}`
    elements[part] = element
    probes[part] = document.createElement('i')
    element.append(probes[part])
    root.append(element)
  }
  host.replaceChildren(root)
  return Promise.resolve({ elements, probes })
}

describe('FeedbackState golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 32 })
})
