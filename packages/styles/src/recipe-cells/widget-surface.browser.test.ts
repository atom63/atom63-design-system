// WidgetSurface's golden cells (packages/design/generated/widget-surface.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/widgets/primitives/widget-surface.css'
import table from '../../../design/generated/widget-surface.cells.json'
import binding from '../../../ui-react/src/widgets/primitives/widget-surface.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** WidgetSurface as the web binding draws a cell: the rim shell around the face, whose ::before is the material. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-WidgetSurface'
  const face = document.createElement('div')
  face.className = 'a63-WidgetSurface-face'
  face.textContent = 'Weather'
  root.append(face)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, face },
    probes: {},
    pseudos: { material: { element: face, pseudo: '::before' } },
  })
}

describe('WidgetSurface golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1 })
})
