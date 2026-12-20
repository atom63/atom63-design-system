// MdxPageSkeleton's golden cells (packages/design/generated/mdx-page-skeleton.cells.json) against
// Chromium; see ./cells.ts. Skeleton's stylesheet is loaded too: the lines' sizes and the figure's
// corner must outrank it.
import { describe } from 'vitest'

import '../../../ui-react/src/components/skeleton/skeleton.css'
import '../../../mdx/src/blocks/mdx-page-skeleton/mdx-page-skeleton.css'
import table from '../../../design/generated/mdx-page-skeleton.cells.json'
import binding from '../../../mdx/src/blocks/mdx-page-skeleton/mdx-page-skeleton.binding.json'
import { checkCells, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: HTMLElement[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

const line = (part: string, shape = 'text'): HTMLElement => {
  const node = el('div', `a63-Skeleton mdx-page-skeleton-${part}`)
  node.dataset.shape = shape
  return node
}

/** A docs page skeleton with its rail, as the web binding draws it. */
function draw(): Promise<Drawn> {
  const eyebrow = line('eyebrow')
  const title = line('title')
  const lede = line('lede')
  const badge = line('badge')
  const duration = line('duration')
  const meta = el('div', 'mdx-page-skeleton-meta', badge, duration)
  const header = el('header', 'mdx-page-skeleton-header', eyebrow, title, lede, meta)
  const tocTitle = line('toc-title')
  const tocLine = line('toc-line')
  const toc = el('div', 'mdx-page-skeleton-toc', tocTitle, tocLine)
  const row = line('row')
  const rows = el('div', 'mdx-page-skeleton-rows', row)
  const figure = line('figure', 'rect')
  const lead = el('section', 'mdx-page-skeleton-lead', rows, figure)
  const heading = line('heading')
  const section = el('section', 'mdx-page-skeleton-section', heading)
  const sections = el('div', 'mdx-page-skeleton-sections', lead, section)
  const railTitle = line('rail-title')
  const railBody = el('div', 'mdx-page-skeleton-rail-body', railTitle)
  const rail = el('aside', 'mdx-page-skeleton-rail', railBody)
  const layout = el('div', 'mdx-page-skeleton-layout', el('div', '', header, toc, sections), rail)
  const root = el('output', 'mdx-page-skeleton', layout)
  root.style.display = 'block'
  host.replaceChildren(root)
  return Promise.resolve({
    elements: {
      root,
      layout,
      header,
      eyebrow,
      title,
      lede,
      meta,
      badge,
      duration,
      toc,
      'toc-title': tocTitle,
      'toc-line': tocLine,
      sections,
      lead,
      section,
      rows,
      row,
      figure,
      heading,
      rail,
      'rail-body': railBody,
      'rail-title': railTitle,
    },
    probes: {},
  })
}

describe('MdxPageSkeleton golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 1 })
})
