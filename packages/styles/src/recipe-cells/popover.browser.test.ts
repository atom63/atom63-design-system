// Popover's golden cells (packages/design/generated/popover.cells.json) against Chromium; see
// ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/popover.cells.json'
import binding from '../../../ui-react/src/components/popover/popover.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A Popover as the web binding draws a cell: the positioner around the popup at the reading
 * width, marked as entering or leaving, holding a header with its title and description.
 */
function draw(id: string): Promise<Drawn> {
  const states = id.split('+')
  const positioner = document.createElement('div')
  positioner.className = 'a63-Popover-positioner'
  const content = document.createElement('div')
  content.className = 'a63-Popover-popup'
  content.dataset.width = 'reading'
  content.style.setProperty('--available-width', '400px')
  content.style.setProperty('--available-height', '300px')
  if (states.includes('starting')) content.dataset.startingStyle = ''
  if (states.includes('ending')) content.dataset.endingStyle = ''
  const header = document.createElement('div')
  header.className = 'a63-Popover-header'
  const title = document.createElement('h2')
  title.className = 'a63-Popover-title'
  title.textContent = 'Dimensions'
  const description = document.createElement('p')
  description.className = 'a63-Popover-description'
  description.textContent = 'Set the size of the layer.'
  header.append(title, description)
  const probe = document.createElement('i')
  content.append(header, probe)
  positioner.append(content)
  host.replaceChildren(positioner)
  return Promise.resolve({
    elements: { positioner, content, header, title, description },
    probes: { content: probe },
  })
}

describe('Popover golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 3 })
})
