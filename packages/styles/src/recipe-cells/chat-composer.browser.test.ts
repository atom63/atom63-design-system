// ChatComposer's golden cells (packages/design/generated/chat-composer.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/chat-composer.cells.json'
import binding from '../../../ui-react/src/components/chat-composer/chat-composer.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A ChatComposer as the web binding draws a cell: the quote, the group with the field, the attach control
 * and the actions, then the footnote. The layout and the states go on the root as the component
 * sets them; focus, streaming and disabled change only what other components draw.
 */
function draw(id: string): Promise<Drawn> {
  const [size, layout, state] = id.split('/')
  const el = (tag: string, className: string, slot?: string) => {
    const element = document.createElement(tag)
    element.className = className
    if (slot) element.dataset.slot = slot
    return element
  }
  const root = el('form', 'a63-ChatComposer', 'chat-composer')
  root.dataset.size = size
  root.dataset.layout = layout
  root.dataset.status = state === 'streaming' ? 'streaming' : 'idle'
  if (state === 'multiline') root.dataset.multiline = ''
  if (state === 'disabled') root.dataset.disabled = ''
  const quote = el('div', 'a63-ChatComposer-quote', 'chat-composer-quote')
  quote.textContent = 'Answer the press first.'
  const group = el('div', 'a63-ChatComposer-group')
  const field = el('textarea', 'a63-ChatComposer-field', 'chat-composer-field')
  const attach = el('div', 'a63-ChatComposer-attach', 'chat-composer-attach')
  const actions = el('div', 'a63-ChatComposer-actions', 'chat-composer-actions')
  group.append(field, attach, actions)
  const footnote = el('p', 'a63-ChatComposer-footnote', 'chat-composer-footnote')
  footnote.textContent = 'Replies can be wrong.'
  root.append(quote, group, footnote)
  // The probe reads the root's slots from a child, where they are inherited.
  const probe = document.createElement('i')
  root.append(probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, quote, group, field, attach, actions, footnote },
    probes: { root: probe },
  })
}

describe('ChatComposer golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 10 })
})
