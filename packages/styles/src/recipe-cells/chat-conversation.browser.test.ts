// ChatConversation's golden cells (packages/design/generated/chat-conversation.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/chat-conversation.cells.json'
import binding from '../../../ui-react/src/components/chat-conversation/chat-conversation.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A ChatConversation as the web binding draws a cell: the viewport, its content and the jump
 * button. The state goes on the root; every cell but scrolled-up follows the latest turn.
 */
function draw(id: string): Promise<Drawn> {
  const el = (className: string, slot: string, tag = 'div') => {
    const element = document.createElement(tag)
    element.className = className
    element.dataset.slot = slot
    return element
  }
  const root = el('a63-ChatConversation', 'chat-conversation')
  root.dataset.state = id === 'scrolled-up' ? 'scrolled-up' : 'following'
  root.style.blockSize = '240px'
  const viewport = el('a63-ChatConversation-viewport', 'chat-conversation-viewport')
  const content = el('a63-ChatConversation-content', 'chat-conversation-content')
  content.textContent = 'The transcript.'
  viewport.append(content)
  const jump = el('a63-ChatConversation-jump', 'chat-conversation-jump', 'button')
  jump.textContent = 'Jump to latest'
  root.append(viewport, jump)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, viewport, content, jump }, probes: {} })
}

describe('ChatConversation golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 10 })
})
