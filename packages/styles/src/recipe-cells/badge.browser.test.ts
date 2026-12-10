// Badge's golden cells (packages/design/generated/badge.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/badge.cells.json'
import binding from '../../../ui-react/src/components/badge/badge.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * The Badge as the web binding draws a cell: a span at rest, a button when interactive (focus is
 * real keyboard input).
 */
async function draw(id: string): Promise<Drawn> {
  const [variant, size, stateText] = id.split('/')
  const states = stateText.split('+')
  const interactive = states.includes('interactive')
  const badge = document.createElement(interactive ? 'button' : 'span')
  badge.className = 'a63-Badge'
  Object.assign(badge.dataset, { slot: 'badge', variant, size })
  if (badge instanceof HTMLButtonElement) {
    badge.type = 'button'
    badge.disabled = states.includes('disabled')
  }
  const label = document.createElement('span')
  label.className = 'a63-Badge-label'
  label.textContent = 'Label'
  const probe = document.createElement('i')
  badge.append(label, probe)
  host.replaceChildren(badge)
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return { elements: { root: badge }, probes: { root: probe } }
}

describe('Badge golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 120 })
})
