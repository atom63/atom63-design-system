// Breadcrumb's golden cells (packages/design/generated/breadcrumb.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/breadcrumb.cells.json'
import binding from '../../../ui-react/src/components/breadcrumb/breadcrumb.binding.json'
import { checkCells, host, type Drawn } from './cells'

const svg = (name: string) => {
  const made = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  made.setAttribute('class', `a63-Breadcrumb-${name}`)
  return made as unknown as HTMLElement
}

/**
 * A trail as the web binding draws a cell: a link, a separator, the collapsed levels and the
 * current page. Hover and focus land on the link by real input.
 */
async function draw(id: string): Promise<Drawn> {
  const states = id.split('+')
  const make = (tag: string, name: string) => {
    const made = document.createElement(tag)
    made.className = `a63-Breadcrumb-${name}`
    return made
  }
  const root = document.createElement('nav')
  root.className = 'a63-Breadcrumb'
  root.setAttribute('aria-label', 'breadcrumb')
  const list = make('ol', 'list')
  const item = make('li', 'item')
  const link = make('a', 'link') as HTMLAnchorElement
  link.href = '#home'
  link.textContent = 'Home'
  item.append(link)
  const separator = make('li', 'separator')
  const separatorGlyph = svg('separator-glyph')
  separator.append(separatorGlyph)
  const ellipsis = make('span', 'ellipsis')
  const ellipsisGlyph = svg('ellipsis-glyph')
  ellipsis.append(ellipsisGlyph)
  const page = make('span', 'page')
  page.setAttribute('aria-current', 'page')
  page.textContent = 'Glyph Fill'
  const pageItem = make('li', 'item')
  pageItem.append(ellipsis, page)
  list.append(item, separator, pageItem)
  const probe = document.createElement('i')
  root.append(list, probe)
  host.replaceChildren(root)
  if (states.includes('hover')) await userEvent.hover(link)
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return {
    elements: {
      root,
      list,
      item,
      link,
      page,
      'separator-glyph': separatorGlyph,
      ellipsis,
      'ellipsis-glyph': ellipsisGlyph,
    },
    probes: { root: probe },
  }
}

describe('Breadcrumb golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
