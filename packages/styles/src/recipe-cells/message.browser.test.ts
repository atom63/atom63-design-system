// Message's golden cells (packages/design/generated/message.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/message.cells.json'
import binding from '../../../ui-react/src/components/message/message.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A Message as the web binding draws a cell: direction and position are attributes on the root. */
function draw(id: string): Promise<Drawn> {
  const [direction, position] = id.split('/')
  const part = (name: string) => {
    const element = document.createElement(name === 'meta' ? 'span' : 'div')
    element.className = `a63-Message${name ? `-${name}` : ''}`
    element.dataset.slot = `message${name ? `-${name}` : ''}`
    return element
  }
  const root = part('')
  root.dataset.direction = direction
  root.dataset.position = position
  const avatar = part('avatar')
  const bubble = part('bubble')
  const content = part('content')
  content.textContent = 'See you at nine.'
  const meta = part('meta')
  meta.textContent = '9:41'
  content.append(meta)
  bubble.append(content)
  root.append(avatar, bubble)
  // The probe reads the root's slots from a child, where they are inherited.
  const probe = document.createElement('i')
  avatar.append(probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, avatar, bubble, content, meta },
    probes: { root: probe },
  })
}

describe('Message golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
