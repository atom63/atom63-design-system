// Collapsible's golden cells (packages/design/generated/collapsible.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/collapsible.cells.json'
import binding from '../../../ui-react/src/components/collapsible/collapsible.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A section as the web binding draws a cell: a trigger with its indicator, and the content.
 * Open, disabled, starting and ending are the attributes Base UI sets.
 */
async function draw(id: string): Promise<Drawn> {
  const states = id.split('+')
  const make = (tag: string, name: string) => {
    const made = document.createElement(tag)
    made.className = name ? `a63-Collapsible-${name}` : 'a63-Collapsible'
    return made
  }
  const root = make('div', '')
  const trigger = make('button', 'trigger') as HTMLButtonElement
  trigger.type = 'button'
  trigger.textContent = 'Toggle'
  const indicator = make('span', 'indicator')
  indicator.setAttribute('aria-hidden', 'true')
  trigger.append(indicator)
  const content = make('div', 'content')
  content.textContent = 'Hidden content'
  if (states.includes('open')) {
    trigger.setAttribute('data-panel-open', '')
    content.setAttribute('data-open', '')
  }
  if (states.includes('disabled')) {
    trigger.setAttribute('data-disabled', '')
    trigger.disabled = true
  }
  if (states.includes('starting')) content.setAttribute('data-starting-style', '')
  if (states.includes('ending')) content.setAttribute('data-ending-style', '')
  const probe = document.createElement('i')
  root.append(trigger, content, probe)
  host.replaceChildren(root)
  return { elements: { root, trigger, indicator, content }, probes: { root: probe } }
}

describe('Collapsible golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
