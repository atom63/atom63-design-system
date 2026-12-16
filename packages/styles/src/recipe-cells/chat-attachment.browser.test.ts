// ChatAttachment's golden cells (packages/design/generated/chat-attachment.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/chat-attachment.cells.json'
import binding from '../../../ui-react/src/components/chat-attachment/chat-attachment.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A ChatAttachment chip as the web binding draws a cell, in its list; a busy chip is aria-busy. */
function draw(id: string): Promise<Drawn> {
  const list = document.createElement('ul')
  list.className = 'a63-ChatAttachments'
  list.dataset.slot = 'chat-attachments'
  const root = document.createElement('li')
  root.className = 'a63-ChatAttachment'
  root.dataset.slot = 'chat-attachment'
  if (id === 'busy') root.setAttribute('aria-busy', 'true')
  const part = (tag: string, className: string, slot: string) => {
    const element = document.createElement(tag)
    element.className = className
    element.dataset.slot = slot
    return element
  }
  const preview = part('span', 'a63-ChatAttachment-preview', 'chat-attachment-preview')
  const body = document.createElement('span')
  body.className = 'a63-ChatAttachment-body'
  const name = part('span', 'a63-ChatAttachment-name', 'chat-attachment-name')
  name.textContent = 'report.pdf'
  const description = part('span', 'a63-ChatAttachment-description', 'chat-attachment-description')
  description.textContent = 'PDF'
  body.append(name, description)
  root.append(preview, body)
  list.append(root)
  host.replaceChildren(list)
  const probes = {
    list: document.createElement('i'),
    root: document.createElement('i'),
    preview: document.createElement('i'),
    name: document.createElement('i'),
    description: document.createElement('i'),
  }
  list.append(probes.list)
  root.append(probes.root)
  preview.append(probes.preview)
  name.append(probes.name)
  description.append(probes.description)
  return Promise.resolve({ elements: { list, root, preview, name, description }, probes })
}

describe('ChatAttachment golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 2 })
})
