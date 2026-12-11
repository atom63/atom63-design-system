// DropdownMenu's golden cells (packages/design/generated/dropdown-menu.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/dropdown-menu.cells.json'
import binding from '../../../ui-react/src/components/menu/menu.binding.json'
import { checkCells, host, type Drawn } from './cells'

const svg = () =>
  document.createElementNS('http://www.w3.org/2000/svg', 'svg') as unknown as HTMLElement

/**
 * A menu panel as the web binding draws a cell: the tone on the panel, and in it a label, a row
 * with an icon and a shortcut carrying the cell's states (a submenu trigger when its submenu is
 * open, the destructive item variant when destructive), a checkbox row's indicator, a submenu
 * arrow and a separator. The panel and the row each hold a probe for their slots.
 */
async function draw(id: string): Promise<Drawn> {
  const [tone, stateText] = id.split('/')
  const states = stateText.split('+')
  const element = (name: string) => {
    const made = document.createElement('div')
    made.className = `a63-Menu-${name}`
    return made
  }
  const root = element('popup')
  if (tone !== 'neutral') root.dataset.tone = tone
  const label = element('label')
  label.textContent = 'Edit'
  const item = element('item')
  item.dataset.variant = states.includes('destructive') ? 'destructive' : 'default'
  if (states.includes('highlighted')) item.dataset.highlighted = ''
  if (states.includes('disabled')) item.dataset.disabled = ''
  if (states.includes('submenu-open')) {
    item.classList.add('a63-Menu-sub-trigger')
    item.dataset.popupOpen = ''
  }
  const glyph = svg()
  const shortcut = element('shortcut')
  shortcut.textContent = '⌘C'
  const itemProbe = document.createElement('i')
  item.append(glyph, 'Copy', shortcut, itemProbe)
  const checkRow = element('item')
  const indicator = element('item-indicator')
  checkRow.append(indicator, 'Grid')
  const subRow = element('item')
  const subIcon = element('sub-icon')
  subRow.append('Share', subIcon)
  const separator = element('separator')
  const probe = document.createElement('i')
  root.append(label, item, separator, checkRow, subRow, probe)
  host.replaceChildren(root)
  return {
    elements: {
      root,
      item,
      glyph,
      shortcut,
      'item-indicator': indicator,
      'sub-icon': subIcon,
      label,
      separator,
    },
    probes: { root: probe, item: itemProbe },
  }
}

describe('DropdownMenu golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
