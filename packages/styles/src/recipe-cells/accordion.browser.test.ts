// Accordion's golden cells (packages/design/generated/accordion.cells.json) against Chromium; see
// ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/accordion.cells.json'
import binding from '../../../ui-react/src/components/accordion/accordion.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * An Accordion as the web binding draws a cell: one item with its trigger, indicator, actions and panel,
 * the states on the trigger (open and disabled as attributes, hover and focus by real input).
 */
async function draw(id: string): Promise<Drawn> {
  const states = id.split('+')
  const part = (tag: string, name: string) => {
    const element = document.createElement(tag)
    element.className = `a63-Accordion${name ? `-${name}` : ''}`
    return element
  }
  const root = part('div', '')
  const item = part('div', 'item')
  const trigger = part('button', 'trigger') as HTMLButtonElement
  trigger.type = 'button'
  trigger.textContent = 'Shipping'
  if (states.includes('open')) trigger.dataset.panelOpen = ''
  if (states.includes('disabled')) trigger.dataset.disabled = ''
  const indicator = part('span', 'indicator')
  trigger.append(indicator)
  const actions = part('div', 'actions')
  const content = part('div', 'panel')
  const inner = part('div', 'content-inner')
  inner.textContent = 'Body text.'
  content.append(inner)
  item.append(trigger, actions, content)
  // A second item, so the drawn one is not the last (which has no hairline).
  root.append(item, part('div', 'item'))
  host.replaceChildren(root)
  if (states.includes('hover')) await userEvent.hover(trigger)
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return {
    elements: { root, item, trigger, indicator, actions, content, 'content-inner': inner },
    pseudos: { plate: { element: trigger, pseudo: '::after' } },
    probes: {},
  }
}

describe('Accordion golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
