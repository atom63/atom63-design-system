// MdxExample's golden cells (packages/design/generated/mdx-example.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/example-container/example-container.css'
import table from '../../../design/generated/mdx-example.cells.json'
import binding from '../../../mdx/src/example-container/example-container.binding.json'
import { checkCells, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: HTMLElement[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

/** An example as the web binding draws it, in the cell's placement and alignment. */
function draw(id: string): Promise<Drawn> {
  const [placement = 'standalone', align = 'center'] = id.split('@')[0].split('/')
  const title = el('p', 'mdx-example-title')
  const description = el('p', 'mdx-example-description')
  const header = el('header', 'mdx-example-header', title, description)
  header.dataset.align = align
  const stage = el('div', 'mdx-example-stage', el('span', ''))
  const frame = el('div', 'mdx-example-frame', stage)
  frame.dataset.placement = placement
  const root = el('div', 'example-container', header, frame)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, header, title, description, frame, stage },
    probes: {},
  })
}

describe('MdxExample golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 4 })
})
