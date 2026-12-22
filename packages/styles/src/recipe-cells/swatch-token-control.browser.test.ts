// SwatchTokenControl's golden cells (packages/design/generated/swatch-token-control.cells.json)
// against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/swatch-token-control.cells.json'
import binding from '../../../ui-react/src/theme/controls/swatch-token-control.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A SwatchTokenControl as the web binding draws a cell: the row, one option with its radio and
 * its swatch. The radio is checked in the selected cell; hover and keyboard focus are forced on
 * the radio, whose states the swatch follows.
 */
async function draw(id: string): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-SwatchTokenControl'
  const option = document.createElement('label')
  option.className = 'a63-SwatchTokenControl-option'
  const input = document.createElement('input')
  input.type = 'radio'
  input.className = 'a63-SwatchTokenControl-input'
  input.checked = id === 'selected'
  const swatch = document.createElement('span')
  swatch.className = 'a63-SwatchTokenControl-swatch'
  option.append(input, swatch)
  root.append(option)
  host.replaceChildren(root)
  if (id === 'hover') await force(input, ['hover'])
  if (id === 'focus-visible') await force(input, ['focus', 'focus-visible'])
  return { elements: { root, option, input, swatch }, probes: {} }
}

describe('SwatchTokenControl golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
