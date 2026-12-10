// DestinationLink's golden cells (packages/design/generated/destination-link.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/destination-link.cells.json'
import binding from '../../../ui-react/src/components/destination-link/destination-link.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The DestinationLink as the web binding draws a cell: hover and focus are real input. */
async function draw(id: string): Promise<Drawn> {
  const [variant, tone, stateText] = id.split('/')
  const states = stateText.split('+')
  const link = document.createElement('a')
  link.className = 'a63-DestinationLink'
  link.href = '#'
  link.textContent = 'the guide'
  Object.assign(link.dataset, { slot: 'destination-link', destinationKind: 'internal', tone })
  // An unset variant is plain; the component leaves it off.
  if (variant !== 'plain') link.dataset.variant = variant
  const probe = document.createElement('i')
  link.append(probe)
  host.replaceChildren(link)
  if (states.includes('hover')) await userEvent.hover(link)
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return { elements: { root: link }, probes: { root: probe } }
}

describe('DestinationLink golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 9 })
})
