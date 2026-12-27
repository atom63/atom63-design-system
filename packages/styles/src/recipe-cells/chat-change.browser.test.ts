// ChatChange's golden cells (packages/design/generated/chat-change.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/chat-change.cells.json'
import binding from '../../../ui-react/src/components/chat-change/chat-change.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A ChatChange as the web binding draws a cell: the row with a thumbnail and the sentence's
 * trigger, then one detail. Focus is forced on the trigger.
 */
async function draw(id: string): Promise<Drawn> {
  const [size, status, state] = id.split('/')
  const el = (tag: string, name: string) => {
    const element = document.createElement(tag)
    element.className = `a63-${name}`
    return element
  }
  const root = el('div', 'ChatChange')
  Object.assign(root.dataset, { media: '', size, slot: 'chat-change', status })
  if (state === 'comparing') root.dataset.comparing = ''
  const header = el('div', 'ChatChange-header')
  const media = el('span', 'ChatChange-media')
  const trigger = el('button', 'ChatChange-trigger')
  const title = el('span', 'ChatChange-title')
  title.textContent = 'Title from 60 to 110'
  trigger.append(title)
  header.append(media, trigger)
  const content = el('ul', 'ChatChange-list')
  const detail = el('li', 'ChatChangeDetail')
  const values = el('span', 'ChatChangeDetail-values')
  values.textContent = '1.2'
  detail.append(values)
  content.append(detail)
  const probe = document.createElement('i')
  root.append(header, content, probe)
  host.replaceChildren(root)
  if (state === 'focus-visible') await force(trigger, [state])
  return {
    elements: { root, header, media, trigger, title, content, detail, values },
    probes: { root: probe },
  }
}

describe('ChatChange golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
