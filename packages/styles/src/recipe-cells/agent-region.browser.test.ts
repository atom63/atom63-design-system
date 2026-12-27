// AgentRegion's golden cells (packages/design/generated/agent-region.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/agent-region.cells.json'
import binding from '../../../ui-react/src/components/agent-region/agent-region.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** An AgentRegion as the web binding draws a cell: the marker with its label, over the content. */
function draw(): Promise<Drawn> {
  const part = (name: string, tag = 'div') => {
    const element = document.createElement(tag)
    element.className = `a63-AgentRegion${name ? `-${name}` : ''}`
    element.dataset.slot = `agent-region${name ? `-${name}` : ''}`
    return element
  }
  const root = part('')
  const marker = part('marker')
  const label = part('label', 'span')
  label.textContent = 'Assistant'
  // The probe reads the marker's slots from a child, where they are inherited.
  const probe = document.createElement('i')
  marker.append(label, probe)
  root.append('Content', marker)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, marker, label },
    probes: { root: probe, marker: probe },
  })
}

describe('AgentRegion golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1 })
})
