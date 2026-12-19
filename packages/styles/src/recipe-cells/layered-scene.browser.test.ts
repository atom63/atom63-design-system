// LayeredScene's golden cells (packages/design/generated/layered-scene.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/layered-scene.cells.json'
import binding from '../../../ui-react/src/components/layered-scene/layered-scene.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A LayeredScene as the web binding draws a cell: the scene in the cell's placement and width,
 * holding its copy and its stage. A cell id ending `@md` is drawn at that viewport width.
 */
function draw(id: string): Promise<Drawn> {
  const [placement, width] = id.split('/')
  const root = document.createElement('section')
  root.className = 'a63-LayeredScene'
  Object.assign(root.dataset, { slot: 'layered-scene', placement, width })
  const content = document.createElement('div')
  content.className = 'a63-LayeredScene-content'
  content.dataset.slot = 'layered-scene-content'
  const stage = document.createElement('div')
  stage.className = 'a63-LayeredScene-stage'
  stage.dataset.slot = 'layered-scene-stage'
  root.append(content, stage)
  const elements: Record<string, HTMLElement> = { root, content, stage }
  const probes: Record<string, HTMLElement> = {}
  for (const [name, node] of Object.entries(elements)) {
    probes[name] = document.createElement('i')
    node.append(probes[name])
  }
  host.replaceChildren(root)
  return Promise.resolve({ elements, probes })
}

describe('LayeredScene golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 6 })
})
