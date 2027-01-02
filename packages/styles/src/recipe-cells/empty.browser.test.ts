// Empty's golden cells (packages/design/generated/empty.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/empty.cells.json'
import binding from '../../../ui-react/src/components/empty/empty.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The Empty as the web binding draws a cell: every part, the error box open. */
function draw(id: string): Promise<Drawn> {
  const [variant, mediaVariant] = id.split('/')
  const part = (tag: string, name: string, slot: string) => {
    const element = document.createElement(tag)
    element.className = `a63-Empty${name ? `-${name}` : ''}`
    element.dataset.slot = `empty${slot ? `-${slot}` : ''}`
    return element
  }
  const root = part('div', '', '')
  root.dataset.variant = variant
  const header = part('div', 'header', 'header')
  const icon = part('div', 'media', 'icon')
  icon.dataset.variant = mediaVariant
  const title = part('div', 'title', 'title')
  title.textContent = 'No projects'
  const description = part('p', 'description', 'description')
  description.textContent = 'Create one to start.'
  header.append(icon, title, description)
  const detail = part('div', 'errorDetail', 'error-detail')
  detail.dataset.state = 'expanded'
  const box = part('div', 'errorBox', 'error-box')
  const text = part('pre', 'errorText', 'error-text')
  text.textContent = 'TypeError: failed to fetch'
  box.append(text)
  detail.append(box)
  const probe = document.createElement('i')
  root.append(header, detail, probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, icon, title, description, 'error-box': box, 'error-text': text },
    probes: { root: probe },
  })
}

describe('Empty golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
