// MdxTechnicalFrame's golden cells (packages/design/generated/mdx-technical-frame.cells.json)
// against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/foundations/frame/mdx-technical-frame.css'
import table from '../../../design/generated/mdx-technical-frame.cells.json'
import binding from '../../../mdx/src/foundations/frame/mdx-technical-frame.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A technical frame as the web binding draws it: the tray and its header row. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'mdx-technical-frame'
  const header = document.createElement('div')
  header.className = 'mdx-technical-frame-header'
  root.append(header)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, header }, probes: {} })
}

describe('MdxTechnicalFrame golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 2 })
})
