// Checkbox's golden cells (packages/design/generated/checkbox.cells.json) against Chromium; see
// ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/checkbox.cells.json'
import binding from '../../../ui-react/src/components/checkbox/checkbox.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The Checkbox as the web binding draws a cell, with its glyph; focus is real keyboard input. */
async function draw(id: string): Promise<Drawn> {
  const [size, stateText] = id.split('/')
  const states = stateText.split('+')
  const mark = states.includes('checked')
    ? 'checked'
    : states.includes('indeterminate')
      ? 'indeterminate'
      : 'unchecked'
  const box = document.createElement('span')
  box.className = 'a63-Checkbox'
  box.role = 'checkbox'
  box.tabIndex = 0
  Object.assign(box.dataset, { slot: 'checkbox', size, indicator: 'visible' })
  box.dataset[mark] = ''
  box.setAttribute('aria-checked', mark === 'indeterminate' ? 'mixed' : String(mark === 'checked'))
  if (states.includes('disabled')) box.dataset.disabled = ''
  if (states.includes('invalid')) box.setAttribute('aria-invalid', 'true')
  const indicator = document.createElement('span')
  indicator.className = 'a63-Checkbox-indicator'
  indicator.dataset.slot = 'checkbox-indicator'
  indicator.dataset[mark] = ''
  indicator.append(document.createElementNS('http://www.w3.org/2000/svg', 'svg'))
  box.append(indicator)
  const probes = { root: document.createElement('i'), indicator: document.createElement('i') }
  box.append(probes.root)
  indicator.append(probes.indicator)
  host.replaceChildren(box)
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return { elements: { root: box, indicator }, probes }
}

describe('Checkbox golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 14 })
})
