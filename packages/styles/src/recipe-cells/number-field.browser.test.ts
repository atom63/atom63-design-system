// NumberField's golden cells (packages/design/generated/number-field.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/number-field.cells.json'
import binding from '../../../ui-react/src/components/number-field/number-field.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A NumberField as the web binding draws a cell: the InputGroup with both step buttons around the input. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-NumberField'
  Object.assign(root.dataset, { slot: 'number-field', size: 'md' })
  const group = document.createElement('div')
  group.className = 'a63-InputGroup'
  Object.assign(group.dataset, { slot: 'input-group', size: 'md' })
  const addon = (align?: string): HTMLElement => {
    const element = document.createElement('div')
    element.className = 'a63-InputGroup-addon'
    element.dataset.slot = 'input-group-addon'
    if (align) element.dataset.align = align
    return element
  }
  const input = document.createElement('input')
  input.className = 'a63-Input-field a63-NumberField-input'
  input.setAttribute('aria-label', 'Amount')
  group.append(addon(), input, addon('inline-end'))
  const probe = document.createElement('i')
  root.append(group, probe)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, input }, probes: { root: probe } })
}

describe('NumberField golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1 })
})
