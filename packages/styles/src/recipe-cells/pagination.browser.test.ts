// Pagination's golden cells (packages/design/generated/pagination.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/pagination.cells.json'
import binding from '../../../ui-react/src/components/pagination/pagination.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * Pagination as the web binding draws a cell: a row with previous, a page link, the ellipsis and
 * next. The current page is the outlined Button and an end link is disabled, both drawn by the
 * Button's recipe, so every cell draws Pagination's own parts the same.
 */
function draw(id: string): Promise<Drawn> {
  const nav = document.createElement('nav')
  nav.className = 'a63-Pagination'
  nav.dataset.slot = 'pagination'
  const content = document.createElement('ul')
  content.className = 'a63-Pagination-content'
  content.dataset.slot = 'pagination-content'
  const link = (classes: string, label: string) => {
    const item = document.createElement('li')
    const anchor = document.createElement('a')
    anchor.className = `a63-Button a63-Pagination-link ${classes}`
    Object.assign(anchor.dataset, { slot: 'pagination-link', size: 'md', variant: 'ghost' })
    anchor.href = '#'
    anchor.textContent = label
    item.append(anchor)
    content.append(item)
    return anchor
  }
  const previous = link('a63-Pagination-nav-link', 'Previous')
  const page = link('', '2')
  if (id === 'current') {
    page.dataset.variant = 'outline'
    page.setAttribute('aria-current', 'page')
  }
  if (id === 'disabled') {
    previous.removeAttribute('href')
    previous.setAttribute('aria-disabled', 'true')
    previous.dataset.disabled = ''
  }
  const ellipsisItem = document.createElement('li')
  const ellipsis = document.createElement('span')
  ellipsis.className = 'a63-Pagination-ellipsis'
  ellipsis.dataset.slot = 'pagination-ellipsis'
  const icon = document.createElement('span')
  icon.className = 'a63-Pagination-ellipsis-icon'
  ellipsis.append(icon)
  ellipsisItem.append(ellipsis)
  content.append(ellipsisItem)
  const next = link('a63-Pagination-nav-link', 'Next')
  nav.append(content)
  host.replaceChildren(nav)
  const probes = {
    content: document.createElement('i'),
    previous: document.createElement('i'),
    next: document.createElement('i'),
    ellipsis: document.createElement('i'),
    'ellipsis-icon': document.createElement('i'),
  }
  content.append(probes.content)
  previous.append(probes.previous)
  next.append(probes.next)
  ellipsis.append(probes.ellipsis)
  icon.append(probes['ellipsis-icon'])
  return Promise.resolve({
    elements: { content, previous, next, ellipsis, 'ellipsis-icon': icon },
    probes,
  })
}

describe('Pagination golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 3 })
})
