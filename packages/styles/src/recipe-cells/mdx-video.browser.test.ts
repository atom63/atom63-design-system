// MdxVideo's golden cells (packages/design/generated/mdx-video.cells.json) against Chromium; see
// ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/video-block/video-block.css'
import table from '../../../design/generated/mdx-video.cells.json'
import binding from '../../../mdx/src/blocks/video-block/video-block.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A video frame as the web binding draws it: the frame, the stage and the toggle. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'mdx-video-block'
  const stage = document.createElement('div')
  stage.className = 'mdx-video-stage'
  const toggle = document.createElement('button')
  toggle.className = 'mdx-video-toggle'
  toggle.type = 'button'
  toggle.textContent = 'Pause video'
  stage.append(toggle)
  root.append(stage)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, stage, toggle }, probes: {} })
}

describe('MdxVideo golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 5 })
})
