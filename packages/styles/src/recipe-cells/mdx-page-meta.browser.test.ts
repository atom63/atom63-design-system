// MdxPageMeta's golden cells (packages/design/generated/mdx-page-meta.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/page-meta/page-meta.css'
import table from '../../../design/generated/mdx-page-meta.cells.json'
import binding from '../../../mdx/src/blocks/page-meta/page-meta.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A page header as the web binding draws it: the meta row, the title and the description. */
function draw(): Promise<Drawn> {
  const root = document.createElement('header')
  root.className = 'mdx-page-meta'
  const metaRow = document.createElement('div')
  metaRow.className = 'mdx-page-meta-eyebrow'
  metaRow.textContent = 'Guide · 6 min read'
  const heading = document.createElement('div')
  heading.className = 'mdx-page-meta-heading'
  const title = document.createElement('h1')
  title.className = 'mdx-page-meta-title'
  title.textContent = 'Tokens, end to end'
  const description = document.createElement('p')
  description.className = 'mdx-page-meta-description'
  description.textContent = 'How one value travels from its source to every screen.'
  heading.append(title, description)
  root.append(metaRow, heading)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, 'meta-row': metaRow, heading, title, description },
    probes: {},
  })
}

describe('MdxPageMeta golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
