// LoadMoreTrigger's golden cells (packages/design/generated/load-more-trigger.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/load-more-trigger.cells.json'
import binding from '../../../ui-react/src/components/load-more-trigger/load-more-trigger.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The LoadMoreTrigger as the web binding draws a cell: its state is `data-state` on the row. */
function draw(id: string): Promise<Drawn> {
  const [variant, stateText] = id.split('/')
  const part = (tag: string, name: string) => {
    const element = document.createElement(tag)
    element.className = `a63-LoadMoreTrigger${name ? `-${name}` : ''}`
    element.dataset.slot = `load-more-trigger${name ? `-${name}` : ''}`
    return element
  }
  const root = part('div', '')
  Object.assign(root.dataset, { variant, state: stateText, hasMessage: '' })
  const message = part('div', 'message')
  message.dataset.variant = variant
  const spinner = part('span', 'spinner')
  const icon = part('span', 'icon')
  const label = document.createElement('span')
  label.textContent = 'Message'
  const action = part('button', 'action')
  action.textContent = 'Retry'
  message.append(spinner, icon, label, action)
  const probe = document.createElement('i')
  root.append(message, probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, message, spinner, icon, action },
    probes: { root: probe },
  })
}

describe('LoadMoreTrigger golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 6 })
})
