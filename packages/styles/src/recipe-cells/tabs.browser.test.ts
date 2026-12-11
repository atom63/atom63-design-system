// Tabs' golden cells (packages/design/generated/tabs.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/tabs.cells.json'
import binding from '../../../ui-react/src/components/tabs/tabs.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A Tabs list as the web binding draws a cell: variant and size on the list, a size of its own on
 * one tab, and the states on that tab (selected and disabled as attributes, hover and focus by
 * real input).
 */
async function draw(id: string): Promise<Drawn> {
  const [variant, size, tabSize, stateText] = id.split('/')
  const states = stateText.split('+')
  const list = document.createElement('div')
  list.className = 'a63-Tabs-list'
  list.dataset.variant = variant
  list.dataset.size = size
  const tab = document.createElement('button')
  tab.className = 'a63-Tabs-tab'
  tab.type = 'button'
  tab.textContent = 'Account'
  tab.dataset.size = tabSize
  if (states.includes('selected')) tab.dataset.active = ''
  if (states.includes('disabled')) tab.dataset.disabled = ''
  const indicator = document.createElement('span')
  indicator.className = 'a63-Tabs-indicator'
  // The probes read the slots: the list's from inside it, the tab's from inside the tab.
  const probes = { root: document.createElement('i'), tab: document.createElement('i') }
  tab.append(probes.tab)
  list.append(tab, indicator, probes.root)
  host.replaceChildren(list)
  if (states.includes('hover')) await userEvent.hover(tab)
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return { elements: { root: list, tab, indicator }, probes }
}

describe('Tabs golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
