// Frame's golden cells (packages/design/generated/frame.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/frame.cells.json'
import binding from '../../../ui-react/src/components/frame/frame.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * Frame as the web binding draws a cell: a tray of the cell's surface with one panel of the
 * cell's surface and its header, title, description and footer; a border state marks the tray
 * and the panel alike.
 */
function draw(id: string): Promise<Drawn> {
  const [tray, surface, state] = id.split('/')
  const border = state.startsWith('border-') ? state.slice('border-'.length) : undefined
  const element = (className: string, slot: string) => {
    const node = document.createElement('div')
    node.className = className
    node.dataset.slot = slot
    if (border && (slot === 'frame' || slot === 'frame-panel')) node.dataset.frameBorder = border
    return node
  }
  const root = element('a63-Frame', 'frame')
  root.dataset.frameTray = tray
  const panel = element('a63-Frame-panel', 'frame-panel')
  panel.dataset.frameSurface = surface
  const parts = {
    'panel-header': element('a63-Frame-header', 'frame-panel-header'),
    'panel-title': element('a63-Frame-title', 'frame-panel-title'),
    'panel-description': element('a63-Frame-description', 'frame-panel-description'),
    'panel-footer': element('a63-Frame-footer', 'frame-panel-footer'),
  }
  parts['panel-header'].append(parts['panel-title'], parts['panel-description'])
  panel.append(parts['panel-header'], parts['panel-footer'])
  root.append(panel)
  host.replaceChildren(root)
  const elements: Record<string, HTMLElement> = { root, panel, ...parts }
  const probes: Record<string, HTMLElement> = {}
  for (const [name, node] of Object.entries(elements)) {
    probes[name] = document.createElement('i')
    node.append(probes[name])
  }
  return Promise.resolve({ elements, probes })
}

describe('Frame golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 14 })
})
