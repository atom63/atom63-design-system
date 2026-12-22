// PageSkeleton's golden cells (packages/design/generated/page-skeleton.cells.json) against
// Chromium; see ./cells.ts. Skeleton's stylesheet is loaded too: the blocks' sizes and the
// pictures' corners must outrank it.
import { describe } from 'vitest'

import '../../../ui-react/src/components/skeleton/skeleton.css'
import '../../../ui-react/src/layout/page-skeleton.css'
import table from '../../../design/generated/page-skeleton.cells.json'
import binding from '../../../ui-react/src/layout/page-skeleton.binding.json'
import { checkCells, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: HTMLElement[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

const block = (part: string, shape = 'block'): HTMLElement => {
  const node = el('div', `a63-Skeleton a63-PageSkeleton-${part}`)
  node.dataset.shape = shape
  return node
}

/** One of every part: a header, the filters, a list row, a card and a grid tile. */
function draw(): Promise<Drawn> {
  const blocks = Object.fromEntries(
    [
      'title',
      'lede',
      'chip-sm',
      'chip-md',
      'chip-lg',
      'chip-xl',
      'search',
      'sort',
      'thumb',
      'cover',
      'tile',
    ].map(part => [part, block(part)])
  )
  const lines = Object.fromEntries(
    ['heading', 'line', 'caption', 'tag', 'tag-wide'].map(part => [part, block(part, 'text')])
  )
  const header = el('div', 'a63-PageSkeleton-header', blocks.title, blocks.lede)
  const chips = el(
    'div',
    'a63-PageSkeleton-chips',
    blocks['chip-sm'],
    blocks['chip-lg'],
    blocks['chip-xl'],
    blocks['chip-md']
  )
  const controls = el('div', 'a63-PageSkeleton-controls', blocks.search, blocks.sort)
  const filters = el('div', 'a63-PageSkeleton-filters', chips, controls)
  const rowLines = el('div', 'a63-PageSkeleton-row-lines', lines.line)
  const row = el('div', 'a63-PageSkeleton-row', blocks.thumb, rowLines)
  const tags = el('div', 'a63-PageSkeleton-tags', lines.tag, lines['tag-wide'])
  const cardLines = el('div', 'a63-PageSkeleton-lines', lines.heading, tags)
  const card = el('div', 'a63-PageSkeleton-item', blocks.cover, cardLines)
  const tile = el(
    'div',
    'a63-PageSkeleton-item',
    blocks.tile,
    el('div', 'a63-PageSkeleton-lines', lines.caption)
  )
  const items = el('div', 'a63-PageSkeleton-items', row, card, tile)
  const root = el('output', 'a63-PageSkeleton', header, filters, items)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: {
      root,
      header,
      filters,
      chips,
      controls,
      items,
      item: card,
      row,
      lines: cardLines,
      'row-lines': rowLines,
      tags,
      ...blocks,
      ...lines,
    },
    probes: {},
  })
}

describe('PageSkeleton golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 1 })
})
