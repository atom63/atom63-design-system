// Select's golden cells (packages/design/generated/select.cells.json) against Chromium; see ./cells.ts.
import { beforeAll, describe } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import table from '../../../design/generated/select.cells.json'
import binding from '../../../ui-react/src/components/select/select.binding.json'
import { checkCells, host, type Drawn } from './cells'

const svg = () => document.createElementNS('http://www.w3.org/2000/svg', 'svg')

/**
 * A Select as the web binding draws a cell: the size, the variant and the trigger's states on the
 * trigger, and beside it an option with its check (the popup is portalled out of the trigger),
 * carrying the option's states. Hover and focus come by real input.
 */
async function draw(id: string): Promise<Drawn> {
  const [size, variant, stateText] = id.split('/')
  const states = stateText.split('+')
  const element = (tag: string, name: string) => {
    const made = document.createElement(tag)
    made.className = `a63-Select-${name}`
    return made
  }
  const root = element('button', 'trigger') as HTMLButtonElement
  root.type = 'button'
  root.dataset.size = size
  root.dataset.variant = variant
  if (states.includes('invalid')) root.dataset.invalid = ''
  if (states.includes('disabled')) root.dataset.disabled = ''
  if (states.includes('open')) root.dataset.popupOpen = ''
  const value = element('span', 'value')
  value.textContent = 'Apple'
  if (states.includes('placeholder')) value.dataset.placeholder = ''
  const icon = element('span', 'icon')
  const iconGlyph = svg()
  icon.append(iconGlyph)
  const probe = document.createElement('i')
  root.append(value, icon, probe)
  const item = element('div', 'item')
  item.classList.add('a63-Menu-item')
  if (states.includes('highlighted-item')) item.dataset.highlighted = ''
  if (states.includes('disabled-item')) item.dataset.disabled = ''
  const indicator = element('span', 'item-indicator')
  const indicatorGlyph = svg()
  indicator.append(indicatorGlyph)
  // The option holds a probe for its slot (the check column's width).
  const itemProbe = document.createElement('i')
  item.append(indicator, itemProbe)
  host.replaceChildren(root, item)
  if (states.includes('hover')) await userEvent.hover(root)
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return {
    elements: {
      root,
      value,
      icon,
      'icon-glyph': iconGlyph as unknown as HTMLElement,
      item,
      'item-indicator': indicator,
      'item-indicator-glyph': indicatorGlyph as unknown as HTMLElement,
    },
    probes: { root: probe, item: itemProbe },
  }
}

describe('Select golden cells match Chromium', () => {
  // The cells are told at the root look, so the page is wider than the phone breakpoint, where
  // an editable control's font size is raised to 16px.
  beforeAll(() => page.viewport(1024, 768))
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
