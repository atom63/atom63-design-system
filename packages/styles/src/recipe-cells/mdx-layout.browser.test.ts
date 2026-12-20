// MdxLayout's golden cells (packages/design/generated/mdx-layout.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/primitives/mdx-layout.css'
import table from '../../../design/generated/mdx-layout.cells.json'
import binding from '../../../mdx/src/primitives/mdx-layout.binding.json'
import { checkCells, host, type Drawn } from './cells'

const el = (tag: string, className: string): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  return node
}

/** The layout primitives as the web binding draws them, the Stack at the cell's gap. */
async function draw(id: string): Promise<Drawn> {
  const [gap = 'md'] = id.split('@')[0].split('/')
  const gapped = el('div', 'mdx-layout-gapped')
  gapped.dataset.gap = gap
  const statGrid = el('div', 'mdx-stat-grid')
  const bleed = el('div', 'mdx-bleed')
  const aside = el('aside', 'mdx-aside')
  const section = (width: string) => {
    const node = el('section', 'mdx-section')
    node.dataset.sectionWidth = width
    return node
  }
  const sectionColumn = section('column')
  const sectionWide = section('wide')
  const sectionBleed = section('bleed')
  const side = (value: string) => {
    const node = el('aside', 'mdx-aside')
    node.dataset.asideSide = value
    return node
  }
  const asideEnd = side('right')
  const asideStart = side('left')
  const root = el('div', 'mdx-layout')
  root.append(
    gapped,
    statGrid,
    bleed,
    aside,
    sectionColumn,
    sectionWide,
    sectionBleed,
    asideEnd,
    asideStart
  )
  host.replaceChildren(root)
  return {
    elements: {
      root,
      gapped,
      'stat-grid': statGrid,
      bleed,
      aside,
      'section-column': sectionColumn,
      'section-wide': sectionWide,
      'section-bleed': sectionBleed,
      'aside-end': asideEnd,
      'aside-start': asideStart,
    },
    probes: {},
  }
}

describe('MdxLayout golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 4 })
})
