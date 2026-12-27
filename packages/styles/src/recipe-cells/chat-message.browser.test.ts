// ChatMessage's golden cells (packages/design/generated/chat-message.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/chat-message.cells.json'
import binding from '../../../ui-react/src/components/chat-message/chat-message.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A ChatMessage as the web binding draws a cell: size, role, appearance and state are attributes on the root. */
function draw(id: string): Promise<Drawn> {
  const [size, role, appearance, state] = id.split('/')
  const part = (name: string) => {
    const element = document.createElement('div')
    element.className = `a63-ChatMessage${name ? `-${name}` : ''}`
    element.dataset.slot = `chat-message${name ? `-${name}` : ''}`
    return element
  }
  const root = part('')
  root.dataset.size = size
  root.dataset.role = role
  root.dataset.appearance = appearance
  root.dataset.state = state
  const body = part('body')
  const attachments = part('attachments')
  const content = part('content')
  const quote = part('quote')
  quote.textContent = 'The summary'
  content.append(quote, 'Here is the summary you asked for.')
  const error = part('error')
  error.textContent = 'The reply stopped early.'
  const actions = part('actions')
  body.append(attachments, content, error, actions)
  root.append(body)
  // The probe reads the root's slots from a child, where they are inherited.
  const probe = document.createElement('i')
  actions.append(probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, body, attachments, content, quote, error, actions },
    probes: { root: probe },
  })
}

describe('ChatMessage golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
