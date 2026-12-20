// MdxLayerStack's golden cells (packages/design/generated/mdx-layer-stack.cells.json) against
// Chromium; see ./cells.ts. The Frame's stylesheet is loaded too: the title, the description and
// the panel must outrank it.
import { describe } from 'vitest'

import '../../../ui-react/src/components/frame/frame.css'
import '../../../mdx/src/blocks/layer-stack/layer-stack.css'
import table from '../../../design/generated/mdx-layer-stack.cells.json'
import binding from '../../../mdx/src/blocks/layer-stack/layer-stack.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: HTMLElement[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

/** A one-layer stack as the web binding draws it, in the cell's state. */
async function draw(id: string): Promise<Drawn> {
  const [state = 'rest'] = id.split('@')[0].split('/')
  const title = el('div', 'a63-Frame-title mdx-layer-stack-title')
  const description = el('div', 'a63-Frame-description mdx-layer-stack-description')
  const header = el('div', 'a63-Frame-header', title, description)
  const badge = el('span', 'mdx-layer-badge')
  const label = el('p', 'mdx-layer-label')
  const rowTitle = el('h3', 'mdx-layer-row-title')
  const head = el('div', 'mdx-layer-head', badge, el('div', '', label, rowTitle))
  const term = el('p', 'mdx-layer-term')
  const def = el('div', 'mdx-layer-def')
  const facets = el('div', 'mdx-layer-facets', el('div', '', term, def))
  const row = el('div', 'a63-Frame-panel mdx-layer-row', head, facets)
  row.dataset.frameSurface = 'card'
  const root = el('div', 'a63-Frame mdx-layer-stack', header, row)
  host.replaceChildren(root)
  if (state === 'hover') await force(row, ['hover'])
  return {
    elements: {
      root,
      title,
      description,
      row,
      head,
      badge,
      label,
      'row-title': rowTitle,
      facets,
      term,
      def,
    },
    probes: {},
  }
}

describe('MdxLayerStack golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 6 })
})
