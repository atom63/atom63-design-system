// NavigationMenu's golden cells (packages/design/generated/navigation-menu.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/navigation-menu.cells.json'
import binding from '../../../ui-react/src/components/navigation-menu/navigation-menu.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const element = (tag: string, className: string) => {
  const node = document.createElement(tag)
  node.className = className
  return node
}

/**
 * A NavigationMenu as the web binding draws a cell: the landmark holding a title with its
 * chevron, and beside it the popup holding a panel with a link, as Base UI portals them. Open
 * marks the title, current the link, disabled the title, and starting or ending the popup and
 * the panel, as Base UI does; hover and focus-visible are forced on the title and the link.
 */
async function draw(id: string): Promise<Drawn> {
  const states = id.replace(/@.*$/, '').split('+')
  const root = element('nav', 'a63-NavigationMenu')
  const trigger = element('button', 'a63-NavigationMenu-trigger')
  trigger.textContent = 'Products'
  const icon = element('span', 'a63-NavigationMenu-trigger-icon')
  trigger.append(icon)
  root.append(trigger)
  const popup = element('div', 'a63-NavigationMenu-popup')
  const content = element('div', 'a63-NavigationMenu-content')
  const link = element('a', 'a63-NavigationMenu-link')
  link.setAttribute('href', '#docs')
  link.textContent = 'Docs'
  content.append(link)
  popup.append(content)
  if (states.includes('open')) trigger.dataset.popupOpen = ''
  if (states.includes('disabled')) trigger.dataset.disabled = ''
  if (states.includes('current')) link.dataset.active = ''
  for (const edge of ['starting', 'ending'])
    if (states.includes(edge)) {
      popup.setAttribute(`data-${edge}-style`, '')
      content.setAttribute(`data-${edge}-style`, '')
    }
  const elements: Record<string, HTMLElement> = {
    root,
    trigger,
    'trigger-icon': icon,
    content,
    popup,
    link,
  }
  const probes: Record<string, HTMLElement> = {}
  for (const [name, node] of Object.entries(elements)) {
    probes[name] = document.createElement('i')
    node.append(probes[name])
  }
  host.replaceChildren(root, popup)
  if (states.includes('hover')) await force([trigger, link], ['hover'])
  if (states.includes('focus-visible')) await force([trigger, link], ['focus', 'focus-visible'])
  return { elements, probes }
}

describe('NavigationMenu golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 8 })
})
