// TabBar's golden cells (packages/design/generated/tab-bar.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/tab-bar.cells.json'
import binding from '../../../ui-react/src/components/tab-bar/tab-bar.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The TabBar as the web binding draws a cell: the states are the destination's (real input). */
async function draw(id: string): Promise<Drawn> {
  const [tone, stateText] = id.split('/')
  const states = stateText.split('+')
  const part = (tag: string, name: string) => {
    const element = document.createElement(tag)
    element.className = `a63-TabBar${name ? `-${name}` : ''}`
    element.dataset.slot = `tab-bar${name ? `-${name}` : ''}`
    return element
  }
  const root = part('nav', '')
  root.dataset.tone = tone
  const list = part('ul', 'list')
  const entry = document.createElement('li')
  const item = part('a', 'item') as HTMLAnchorElement
  item.href = '#'
  if (states.includes('current')) item.setAttribute('aria-current', 'page')
  const icon = part('span', 'icon')
  const badge = part('span', 'badge')
  badge.textContent = '3'
  icon.append(badge)
  const label = part('span', 'label')
  label.textContent = 'Home'
  item.append(icon, label)
  entry.append(item)
  list.append(entry)
  const probe = document.createElement('i')
  root.append(list, probe)
  host.replaceChildren(root)
  if (states.includes('hover')) await userEvent.hover(item)
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return { elements: { root, item, badge }, probes: { root: probe } }
}

describe('TabBar golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 8 })
})
