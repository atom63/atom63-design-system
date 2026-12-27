// InformSpotlight's golden cells (packages/design/generated/inform-spotlight.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/inform/surfaces/inform-spotlight.css'
import table from '../../../design/generated/inform-spotlight.cells.json'
import binding from '../../../ui-react/src/inform/surfaces/inform-spotlight.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/** The layer, its cutout and its bubble with an action strip; focus is forced on the bubble. */
async function draw(id: string): Promise<Drawn> {
  const element = (className: string) => {
    const node = document.createElement('div')
    node.className = className
    return node
  }
  const root = element('a63-InformSpotlight')
  root.style.position = 'relative'
  const cutout = element('a63-InformSpotlight-cutout')
  const bubble = element('a63-InformSpotlight-bubble')
  bubble.tabIndex = -1
  const actions = element('a63-InformActions')
  bubble.append(actions)
  root.append(cutout, bubble)
  host.replaceChildren(root)
  if (id === 'focus-visible') await force(bubble, ['focus-visible'])
  return { elements: { cutout, bubble, actions }, probes: {} }
}

describe('InformSpotlight golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 2 })
})
