// Video's golden cells (packages/design/generated/video.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/video.cells.json'
import binding from '../../../ui-react/src/media/video.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A Video as the web binding draws a cell: the root and its fallback note. A browser keeps the
 * children of a real video element out of the render tree, so the root is a plain block here.
 */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-Video'
  const fallback = document.createElement('p')
  fallback.className = 'a63-Video-fallback'
  root.append(fallback)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, fallback }, probes: {} })
}

describe('Video golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1 })
})
