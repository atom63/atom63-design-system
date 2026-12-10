// Steps' golden cells (packages/design/generated/steps.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/steps.cells.json'
import binding from '../../../ui-react/src/components/steps/steps.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * Steps as the web binding draws a cell: a step before the cell's step, so the cell's step has
 * the connector a labelled list draws, then the cell's step in its state.
 */
function draw(id: string): Promise<Drawn> {
  const [variant, tone, stepState] = id.split('/')
  const part = (tag: string, name: string) => {
    const element = document.createElement(tag)
    element.className = `a63-Steps${name ? `-${name}` : ''}`
    element.dataset.slot = `steps${name ? `-${name}` : ''}`
    return element
  }
  const root = part('ol', '')
  Object.assign(root.dataset, { variant, tone })
  root.style.width = '320px'
  const step = (state: string) => {
    const item = part('li', 'item')
    item.dataset.state = state
    const segment = part('span', 'segment')
    const marker = part('span', 'marker')
    marker.textContent = '2'
    const label = part('span', 'label')
    label.textContent = 'Step'
    item.append(segment, marker, label)
    return { item, segment, marker, label }
  }
  const drawn = step(stepState)
  root.append(step('done').item, drawn.item)
  const probe = document.createElement('i')
  root.append(probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: {
      root,
      item: drawn.item,
      segment: drawn.segment,
      marker: drawn.marker,
      label: drawn.label,
    },
    probes: { root: probe },
    pseudos: { connector: { element: drawn.item, pseudo: '::before' } },
  })
}

describe('Steps golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
