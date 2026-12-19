// Autocomplete's golden cells (packages/design/generated/autocomplete.cells.json) against Chromium; see ./cells.ts.
import { beforeAll, describe } from 'vitest'
import { page } from 'vitest/browser'

import table from '../../../design/generated/autocomplete.cells.json'
import binding from '../../../ui-react/src/components/autocomplete/autocomplete.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * An Autocomplete list as the web binding draws a cell: the popup holding the empty and status
 * copy. The field is an InputGroup, so Input's cells hold its looks; no state changes the copy.
 */
function draw(): Promise<Drawn> {
  const popup = document.createElement('div')
  popup.className = 'a63-Autocomplete-popup'
  const empty = document.createElement('div')
  empty.className = 'a63-Autocomplete-empty'
  empty.textContent = 'No results'
  const status = document.createElement('div')
  status.className = 'a63-Autocomplete-status'
  status.textContent = '3 results'
  popup.append(empty, status)
  host.replaceChildren(popup)
  return Promise.resolve({ elements: { root: popup, empty, status }, probes: {} })
}

describe('Autocomplete golden cells match Chromium', () => {
  // Wider than 40rem, where an editable control's font size is raised to 16px: the cells are
  // told at the root look.
  beforeAll(() => page.viewport(1024, 768))
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1 })
})
