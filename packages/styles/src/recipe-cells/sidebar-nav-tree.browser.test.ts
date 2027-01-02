// SidebarNavTree's golden cells (packages/design/generated/sidebar-nav-tree.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/sidebar-nav-tree.cells.json'
import binding from '../../../ui-react/src/components/sidebar-nav-tree/sidebar-nav-tree.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A SidebarNavTree as the web binding draws a cell, inside the Sidebar wrapper whose colours it
 * reads: the group with its title, a row in the cell's tone (current when the cell is), the
 * expand toggle and a nested list. A hovered row and the toggle's hover and focus are forced.
 */
async function draw(id: string): Promise<Drawn> {
  const [tone, state] = id.split('/')
  const probes: Record<string, HTMLElement> = {}
  const make = (tag: string, part: string, className: string) => {
    const node = document.createElement(tag)
    node.className = className
    probes[part] = document.createElement('i')
    node.append(probes[part])
    return node
  }
  const wrapper = document.createElement('div')
  wrapper.className = 'a63-Sidebar-wrapper'
  const root = make('div', 'root', 'a63-Sidebar-group a63-SidebarNavTree')
  const label = make('div', 'group-label', 'a63-Sidebar-group-label a63-SidebarNavTree-group-label')
  const item = make('a', 'item', 'a63-Sidebar-menu-button a63-SidebarNavTree-item')
  item.dataset.size = 'sm'
  item.dataset.tone = tone
  item.dataset.active = String(state === 'current')
  const toggle = make('button', 'toggle', 'a63-SidebarNavTree-toggle')
  const sub = make('ul', 'sub', 'a63-Sidebar-menu-sub a63-SidebarNavTree-sub-list')
  root.append(label, item, toggle, sub)
  wrapper.append(root)
  host.replaceChildren(wrapper)
  // Hover shows on the row and on the toggle; they take it one at a time in the browser, so
  // both are forced at once.
  if (state === 'hover') await force([item, toggle], ['hover'])
  if (state === 'focus-visible') await force(toggle, ['focus', 'focus-visible'])
  return {
    elements: { root, 'group-label': label, item, toggle, sub },
    probes,
    pseudos: { 'item-plate': { element: item, pseudo: '::after' } },
  }
}

describe('SidebarNavTree golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 10 })
})
