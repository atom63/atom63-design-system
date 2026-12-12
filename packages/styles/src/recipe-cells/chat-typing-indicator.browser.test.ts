// ChatTypingIndicator's golden cells (packages/design/generated/chat-typing-indicator.cells.json)
// against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/chat-typing-indicator.cells.json'
import binding from '../../../ui-react/src/components/chat-typing-indicator/chat-typing-indicator.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A ChatTypingIndicator as the web binding draws a cell: the hidden label and three dots. */
function draw(): Promise<Drawn> {
  const root = document.createElement('span')
  root.className = 'a63-ChatTypingIndicator'
  root.dataset.slot = 'chat-typing-indicator'
  const label = document.createElement('span')
  label.className = 'a63-ChatTypingIndicator-label'
  label.textContent = 'Assistant is typing'
  root.append(label)
  const dots = [0, 1, 2].map(() => {
    const dot = document.createElement('span')
    dot.className = 'a63-ChatTypingIndicator-dot'
    dot.dataset.slot = 'chat-typing-indicator-dot'
    return dot
  })
  root.append(...dots)
  // The probe reads the root's slots from a child, where they are inherited.
  const probe = document.createElement('i')
  root.append(probe)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, dot: dots[0] }, probes: { root: probe } })
}

describe('ChatTypingIndicator golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
