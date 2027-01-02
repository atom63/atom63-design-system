// Button's golden cells (packages/design/generated/button.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/button.cells.json'
import binding from '../../../ui-react/src/components/button/button.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The Button as the web binding draws a cell; hover and focus are real pointer and keyboard input. */
async function draw(id: string): Promise<Drawn> {
  const [variant, size, shape, tone, edge, stateText] = id.split('/')
  const states = stateText.split('+')
  const button = document.createElement('button')
  button.className = 'a63-Button'
  button.type = 'button'
  Object.assign(button.dataset, { slot: 'button', variant, size, shape, tone })
  if (edge !== '-') button.dataset.edge = edge
  if (states.includes('pressed')) button.dataset.pressed = ''
  if (states.includes('disabled')) button.dataset.disabled = ''
  if (states.includes('disabled') && !states.includes('loading')) button.disabled = true
  if (states.includes('loading')) {
    button.dataset.loading = ''
    button.setAttribute('aria-busy', 'true')
    button.setAttribute('aria-disabled', 'true')
  }
  if (states.includes('expanded')) button.setAttribute('aria-expanded', 'true')
  const label = document.createElement('span')
  label.className = 'a63-Button-label'
  label.dataset.slot = 'button-label'
  label.textContent = size.startsWith('icon') ? '' : 'Continue'
  button.append(label)
  const probes = { root: document.createElement('i'), label: document.createElement('i') }
  button.append(probes.root)
  label.append(probes.label)
  host.replaceChildren(button)
  if (states.includes('hover')) await userEvent.hover(button)
  if (states.includes('focus-visible')) {
    button.tabIndex = 0
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return {
    elements: { root: button, label },
    probes,
    pseudos: { plate: { element: button, pseudo: '::after' } },
  }
}

describe('Button golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1000 })
})
