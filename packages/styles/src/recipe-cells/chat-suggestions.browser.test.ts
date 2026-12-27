// ChatSuggestions' golden cells (packages/design/generated/chat-suggestions.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/chat-suggestions.cells.json'
import binding from '../../../ui-react/src/components/chat-suggestions/chat-suggestions.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** ChatSuggestions as the web binding draws a cell: the row with two pills; Button draws the pills' states. */
function draw(id: string): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-ChatSuggestions'
  root.dataset.slot = 'chat-suggestions'
  root.dataset.size = id.split('/')[0]
  for (const text of ['Summarise this', 'Draft a reply']) {
    const pill = document.createElement('button')
    pill.type = 'button'
    pill.dataset.slot = 'chat-suggestion'
    pill.textContent = text
    root.append(pill)
  }
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root }, probes: {} })
}

describe('ChatSuggestions golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 0 })
})
