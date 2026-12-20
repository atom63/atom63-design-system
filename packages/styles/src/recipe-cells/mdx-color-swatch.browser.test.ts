// MdxColorSwatch's golden cells (packages/design/generated/mdx-color-swatch.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/color-swatch-item/color-swatch-item.css'
import table from '../../../design/generated/mdx-color-swatch.cells.json'
import binding from '../../../mdx/src/blocks/color-swatch-item/color-swatch-item.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A colour swatch as the web binding draws it: the chip, the name and the variable. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'mdx-color-swatch'
  const frame = document.createElement('div')
  frame.className = 'mdx-color-swatch-frame'
  const text = document.createElement('div')
  text.className = 'mdx-color-swatch-text'
  const name = document.createElement('div')
  name.className = 'mdx-color-swatch-name'
  name.textContent = 'Page surface'
  const variable = document.createElement('div')
  variable.className = 'mdx-color-swatch-var'
  variable.textContent = '--a63-surface-page'
  text.append(name, variable)
  const probe = document.createElement('span')
  root.append(frame, text, probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, frame, text, name, variable },
    probes: { root: probe },
  })
}

describe('MdxColorSwatch golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
