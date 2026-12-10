// Radio's golden cells (packages/design/generated/radio.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/radio.cells.json'
import binding from '../../../ui-react/src/components/radio/radio.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The Radio as the web binding draws a cell; focus is real keyboard input. */
async function draw(id: string): Promise<Drawn> {
  const [size, stateText] = id.split('/')
  const states = stateText.split('+')
  const checked = states.includes('checked')
  const box = document.createElement('span')
  box.className = 'a63-Radio'
  box.role = 'radio'
  box.tabIndex = 0
  Object.assign(box.dataset, { slot: 'radio', size, indicator: 'visible' })
  box.dataset[checked ? 'checked' : 'unchecked'] = ''
  box.setAttribute('aria-checked', String(checked))
  if (states.includes('disabled')) box.dataset.disabled = ''
  if (states.includes('invalid')) box.setAttribute('aria-invalid', 'true')
  const indicator = document.createElement('span')
  indicator.className = 'a63-Radio-indicator'
  indicator.dataset.slot = 'radio-indicator'
  indicator.dataset[checked ? 'checked' : 'unchecked'] = ''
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

describe('Radio golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 50 })
})
