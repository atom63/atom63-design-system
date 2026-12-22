// VideoDialog's golden cells (packages/design/generated/video-dialog.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/video-dialog.cells.json'
import binding from '../../../ui-react/src/media/video-dialog.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A VideoDialog as the web binding draws a cell: the scrim, then the viewport holding the player
 * and its media. Entering and leaving go on the scrim and the player before they are drawn, so no
 * transition runs.
 */
function draw(id: string): Promise<Drawn> {
  const states = id.split('+')
  const backdrop = document.createElement('div')
  backdrop.className = 'a63-VideoDialog-backdrop'
  const viewport = document.createElement('div')
  viewport.className = 'a63-VideoDialog-viewport'
  const root = document.createElement('div')
  root.className = 'a63-VideoDialog'
  const media = document.createElement('div')
  media.className = 'a63-VideoDialog-media'
  for (const state of ['starting', 'ending'])
    if (states.includes(state))
      for (const made of [backdrop, root]) made.setAttribute(`data-${state}-style`, '')
  root.append(media)
  viewport.append(root)
  host.replaceChildren(backdrop, viewport)
  return Promise.resolve({ elements: { root, backdrop, viewport, media }, probes: {} })
}

describe('VideoDialog golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 3 })
})
