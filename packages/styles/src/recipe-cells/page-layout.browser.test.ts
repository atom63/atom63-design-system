// PageLayout's golden cells (packages/design/generated/page-layout.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/layout/page-layout.css'
import table from '../../../design/generated/page-layout.cells.json'
import binding from '../../../ui-react/src/layout/page-layout.binding.json'
import { checkCells, host, type Drawn } from './cells'

const el = (tag: string, className: string, attributes: Record<string, string> = {}) => {
  const node = document.createElement(tag)
  node.className = className
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value)
  return node
}

const widths = ['fluid', 'widest', 'wider', 'wide', 'default', 'narrow', 'narrower', 'narrowest']

/** The page layout primitives as the web binding draws them, at the cell's axis values. */
async function draw(id: string): Promise<Drawn> {
  const [gap = '8', padding = 'all', spacing = 'default', top = 'flush', sectionGap = 'on'] = id
    .split('@')[0]
    .split('/')
  const page = el('main', 'a63-Page', { 'data-padded': '' })
  const container = el('div', 'a63-Container', { 'data-gap': gap, 'data-padding': padding })
  const containerGrid = el('div', 'a63-Container', {
    'data-gap': gap,
    'data-padding': padding,
    'data-chrome': 'grid',
  })
  const frames = Object.fromEntries(widths.map(w => [`width-${w}`, el('div', `a63-MaxWidth-${w}`)]))
  const section = el('section', 'a63-Section', {
    'data-spacing': spacing,
    'data-top': top,
    'data-gap': sectionGap,
  })
  const flow = el('p', '')
  const content = el('article', 'a63-ReaderLayout-content')
  content.append(flow, el('p', ''))
  const aside = el('div', 'a63-ReaderLayout-aside')
  const reader = el('div', 'a63-ReaderLayout')
  reader.append(content, aside)
  const root = el('div', 'a63-PageLayout')
  root.append(page, container, containerGrid, ...Object.values(frames), section, reader)
  host.replaceChildren(root)
  return {
    elements: {
      root,
      'page-padded': page,
      container,
      'container-grid': containerGrid,
      ...frames,
      section,
      reader,
      'reader-content': content,
      'reader-flow': flow,
      'reader-aside': aside,
    },
    probes: {},
  }
}

describe('PageLayout golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 4 })
})
