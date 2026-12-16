// Tooltip's golden cells (packages/design/generated/tooltip.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/tooltip.cells.json'
import binding from '../../../ui-react/src/components/tooltip/tooltip.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A Tooltip as the web binding draws a cell: the positioner around the popup and its viewport, marked as entering, leaving or instant. */
function draw(id: string): Promise<Drawn> {
  const states = id.split('+')
  const positioner = document.createElement('div')
  positioner.className = 'a63-Tooltip-positioner'
  const popup = document.createElement('div')
  popup.className = 'a63-Tooltip-popup'
  if (states.includes('starting')) popup.dataset.startingStyle = ''
  if (states.includes('ending')) popup.dataset.endingStyle = ''
  if (states.includes('instant')) popup.dataset.instant = ''
  const viewport = document.createElement('div')
  viewport.className = 'a63-Tooltip-viewport'
  viewport.textContent = 'Bold'
  const probe = document.createElement('i')
  popup.append(viewport, probe)
  positioner.append(popup)
  host.replaceChildren(positioner)
  return Promise.resolve({ elements: { positioner, popup, viewport }, probes: { popup: probe } })
}

describe('Tooltip golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 3 })
})
