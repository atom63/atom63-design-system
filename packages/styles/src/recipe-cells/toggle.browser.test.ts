// Toggle's golden cells (packages/design/generated/toggle.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/toggle.cells.json'
import binding from '../../../ui-react/src/components/toggle/toggle.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/** The Toggle as the web binding draws a cell: hover and focus are real input, a press is forced. */
async function draw(id: string): Promise<Drawn> {
  const [tone, size, stateText] = id.split('/')
  const states = stateText.split('+')
  const toggle = document.createElement('button')
  toggle.className = 'a63-Toggle'
  toggle.type = 'button'
  Object.assign(toggle.dataset, { slot: 'toggle', tone, size })
  if (states.includes('on')) toggle.dataset.pressed = ''
  toggle.setAttribute('aria-pressed', String(states.includes('on')))
  if (states.includes('disabled')) {
    toggle.dataset.disabled = ''
    toggle.disabled = true
  }
  const content = document.createElement('span')
  content.className = 'a63-Toggle-content'
  content.dataset.slot = 'toggle-content'
  content.textContent = 'Bold'
  toggle.append(content)
  const probes = { root: document.createElement('i'), content: document.createElement('i') }
  toggle.append(probes.root)
  content.append(probes.content)
  host.replaceChildren(toggle)
  if (states.includes('hover')) await userEvent.hover(toggle)
  if (states.includes('pressed')) await force(toggle, ['active'])
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return { elements: { root: toggle, content }, probes }
}

describe('Toggle golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 200 })
})
