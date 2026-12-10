// Amount's golden cells (packages/design/generated/amount.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/amount.cells.json'
import binding from '../../../ui-react/src/components/amount/amount.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The Amount as the web binding draws a cell: "$13" with a ".25" fraction. */
function draw(id: string): Promise<Drawn> {
  const [size, fraction] = id.split('/')
  const root = document.createElement('span')
  root.className = 'a63-Amount'
  Object.assign(root.dataset, { slot: 'amount', size, fraction })
  const digits = document.createElement('span')
  digits.ariaHidden = 'true'
  digits.textContent = '$13'
  const part = document.createElement('span')
  part.className = 'a63-AmountFraction'
  part.dataset.slot = 'amount-fraction'
  part.textContent = '.25'
  digits.append(part)
  const probe = document.createElement('i')
  root.append(digits, probe)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, fraction: part }, probes: { root: probe } })
}

describe('Amount golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 3 })
})
