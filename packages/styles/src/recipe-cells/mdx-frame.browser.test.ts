// MdxFrame's golden cells (packages/design/generated/mdx-frame.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/foundations/frame/mdx-frame.css'
import table from '../../../design/generated/mdx-frame.cells.json'
import binding from '../../../mdx/src/foundations/frame/mdx-frame.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A frame as the web binding draws it: the tray with its header and footer. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'mdx-frame'
  const header = document.createElement('div')
  header.className = 'mdx-frame-header'
  const footer = document.createElement('div')
  footer.className = 'mdx-frame-footer'
  root.append(header, footer)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, header, footer }, probes: {} })
}

describe('MdxFrame golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 2 })
})
