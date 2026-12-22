// ProgressiveBlur's golden cells (packages/design/generated/progressive-blur.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/progressive-blur.cells.json'
import binding from '../../../ui-react/src/components/progressive-blur/progressive-blur.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A ProgressiveBlur as the web binding draws a cell: the ramp, positioned so it can stack. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-ProgressiveBlur'
  root.style.position = 'absolute'
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root }, probes: {} })
}

describe('ProgressiveBlur golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 0 })
})
