// ToggleGroup's golden cells (packages/design/generated/toggle-group.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/toggle-group.cells.json'
import binding from '../../../ui-react/src/components/toggle-group/toggle-group.binding.json'
import { checkCells, host, type Drawn } from './cells'

const toggle = (tone: string): HTMLButtonElement => {
  const item = document.createElement('button')
  item.className = 'a63-Toggle'
  item.type = 'button'
  Object.assign(item.dataset, { slot: 'toggle-group-item', tone, size: 'md' })
  item.setAttribute('aria-pressed', 'false')
  return item
}

/**
 * A ToggleGroup as the web binding draws a cell: the variant on the group, and the tone and the
 * states on the middle item of three, so the welded end corners of a segmented bar stay out of
 * it (selected and disabled as attributes, hover and focus by real input).
 */
async function draw(id: string): Promise<Drawn> {
  const [variant, tone, stateText] = id.split('/')
  const states = stateText.split('+')
  const group = document.createElement('div')
  group.className = 'a63-ToggleGroup'
  Object.assign(group.dataset, { slot: 'toggle-group', variant, orientation: 'horizontal', tone })
  const item = toggle(tone)
  if (states.includes('selected')) {
    item.dataset.pressed = ''
    item.setAttribute('aria-pressed', 'true')
  }
  if (states.includes('disabled')) {
    item.dataset.disabled = ''
    item.disabled = true
  }
  const content = document.createElement('span')
  content.className = 'a63-Toggle-content'
  content.textContent = 'Week'
  item.append(content)
  const separator = document.createElement('div')
  separator.className = 'a63-ToggleGroup-separator'
  separator.dataset.orientation = 'vertical'
  // The probes read the slots: the group's from inside it, an item's from inside the item.
  const probes = {
    root: document.createElement('i'),
    item: document.createElement('i'),
    content: document.createElement('i'),
    separator: document.createElement('i'),
  }
  item.append(probes.item)
  content.append(probes.content)
  separator.append(probes.separator)
  group.append(toggle(tone), item, separator, toggle(tone), probes.root)
  host.replaceChildren(group)
  if (states.includes('hover')) await userEvent.hover(item)
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}{Tab}')
  }
  return { elements: { root: group, item, content, separator }, probes }
}

describe('ToggleGroup golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 10 })
})
