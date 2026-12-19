// UIProvider's golden cells (packages/design/generated/ui-provider.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/ui-provider.cells.json'
import binding from '../../../ui-react/src/styles/reset.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The provider's element with a nested theme scope inside it. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-UIProvider'
  const theme = document.createElement('div')
  theme.className = 'a63-Atom63Theme'
  const probe = document.createElement('i')
  root.append(theme, probe)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, theme }, probes: { root: probe } })
}

describe('UIProvider golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1 })
})
