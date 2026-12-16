// PreviewCard's golden cells (packages/design/generated/preview-card.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/preview-card.cells.json'
import binding from '../../../ui-react/src/components/preview-card/preview-card.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A PreviewCard as the web binding draws a cell: the positioner around the popup, marked as entering or leaving. */
function draw(id: string): Promise<Drawn> {
  const states = id.split('+')
  const positioner = document.createElement('div')
  positioner.className = 'a63-PreviewCard-positioner'
  const content = document.createElement('div')
  content.className = 'a63-PreviewCard-popup'
  content.style.setProperty('--available-width', '400px')
  content.textContent = 'A preview of the linked page.'
  if (states.includes('starting')) content.dataset.startingStyle = ''
  if (states.includes('ending')) content.dataset.endingStyle = ''
  const probe = document.createElement('i')
  content.append(probe)
  positioner.append(content)
  host.replaceChildren(positioner)
  return Promise.resolve({ elements: { positioner, content }, probes: { content: probe } })
}

describe('PreviewCard golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 3 })
})
