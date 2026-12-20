// MdxDocExample's golden cells (packages/design/generated/mdx-doc-example.cells.json) against
// Chromium; see ./cells.ts. TechnicalFrame's sheet is loaded too: the example's header must outrank it.
import { describe } from 'vitest'

import '../../../mdx/src/foundations/frame/mdx-technical-frame.css'
import '../../../mdx/src/blocks/doc-example/doc-example.css'
import table from '../../../design/generated/mdx-doc-example.cells.json'
import binding from '../../../mdx/src/blocks/doc-example/doc-example.binding.json'
import { checkCells, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: HTMLElement[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

/** An example as the web binding draws it: the title, the frame's header row and the preview. */
function draw(): Promise<Drawn> {
  const title = el('figcaption', 'mdx-doc-example-title')
  title.textContent = 'Example'
  const header = el('div', 'mdx-technical-frame-header')
  const preview = el('div', 'mdx-doc-example-preview')
  const frame = el('div', 'mdx-technical-frame', header, preview)
  const root = el('figure', 'doc-example', title, frame)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, title, header, preview }, probes: {} })
}

describe('MdxDocExample golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
