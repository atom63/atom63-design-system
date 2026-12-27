// WidgetGrid's golden cells (packages/design/generated/widget-grid.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/widgets/layout/widget-grid.css'
import table from '../../../design/generated/widget-grid.cells.json'
import binding from '../../../ui-react/src/widgets/layout/widget-grid.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** WidgetGrid as the web binding draws a cell: the container around its tracks, holding one tile. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-WidgetGrid'
  const tracks = document.createElement('div')
  tracks.className = 'a63-WidgetGrid-tracks'
  const probe = document.createElement('i')
  tracks.append(probe)
  root.append(tracks)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, tracks }, probes: { tracks: probe } })
}

describe('WidgetGrid golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 0 })
})
