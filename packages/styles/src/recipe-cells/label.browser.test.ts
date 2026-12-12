// Label's golden cells (packages/design/generated/label.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/label.cells.json'
import binding from '../../../ui-react/src/components/label/label.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A Label as the web binding draws a cell, with the input it names after it: disabled is that
 * input's. Invalid is drawn by the field around the label (it takes the field's colour), not by
 * the recipe, so its cell is the label's own look and the field is left out.
 */
function draw(id: string): Promise<Drawn> {
  const states = id.split('+')
  const field = document.createElement('div')
  const root = document.createElement('label')
  root.className = 'a63-Label'
  root.dataset.slot = 'label'
  root.textContent = 'Email'
  const probe = document.createElement('i')
  root.append(probe)
  const input = document.createElement('input')
  input.disabled = states.includes('disabled')
  field.append(root, input)
  host.replaceChildren(field)
  return Promise.resolve({ elements: { root }, probes: { root: probe } })
}

describe('Label golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 3 })
})
