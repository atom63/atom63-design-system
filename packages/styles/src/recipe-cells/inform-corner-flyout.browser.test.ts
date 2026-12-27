// InformCornerFlyout's golden cells (packages/design/generated/inform-corner-flyout.cells.json)
// against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/inform/surfaces/inform-corner-flyout.css'
import table from '../../../design/generated/inform-corner-flyout.cells.json'
import binding from '../../../ui-react/src/inform/surfaces/inform-corner-flyout.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * The card as the web binding draws a cell, with its action strip, in its entrance state, and the
 * stack that places the cards beside it.
 */
function draw(id: string): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-InformCornerFlyout'
  if (id === 'entered') root.dataset.state = 'entered'
  if (id === 'leaving') root.dataset.leaving = ''
  const actions = document.createElement('div')
  actions.className = 'a63-InformActions'
  const probe = document.createElement('i')
  root.append(actions, probe)
  const stack = document.createElement('div')
  stack.className = 'a63-InformFlyoutStack'
  stack.dataset.placement = 'bottom-right'
  const stackProbe = document.createElement('i')
  stack.append(stackProbe)
  host.replaceChildren(root, stack)
  return Promise.resolve({
    elements: { root, actions, stack },
    probes: { root: probe, stack: stackProbe },
  })
}

describe('InformCornerFlyout golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 3 })
})
