// PageTitle's golden cells (packages/design/generated/page-title.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/page-title.cells.json'
import binding from '../../../ui-react/src/components/page-title/page-title.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The PageTitle as the web binding draws a cell: collapsed is an attribute on the root. */
function draw(id: string): Promise<Drawn> {
  const [display, stateText] = id.split('/')
  const part = (tag: string, name: string) => {
    const element = document.createElement(tag)
    element.className = `a63-PageTitle${name ? `-${name}` : ''}`
    element.dataset.slot = `page-title${name ? `-${name}` : ''}`
    return element
  }
  const root = part('header', '')
  root.dataset.display = display
  if (stateText.split('+').includes('collapsed')) root.dataset.collapsed = ''
  const bar = part('div', 'bar')
  const barTitle = part('span', 'bar-title')
  barTitle.textContent = 'Wi-Fi'
  bar.append(part('div', 'leading'), barTitle, part('div', 'trailing'))
  const large = part('div', 'large')
  const heading = part('h1', 'heading')
  heading.textContent = 'Wi-Fi'
  const meta = part('p', 'meta')
  meta.textContent = '3 networks'
  large.append(heading, meta)
  root.append(bar, large)
  // The root is display: contents and draws nothing; the probe reads its slots from a child.
  const probe = document.createElement('i')
  large.append(probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, bar, 'bar-title': barTitle, large, heading, meta },
    probes: { root: probe },
  })
}

describe('PageTitle golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
