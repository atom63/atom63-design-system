// Table's golden cells (packages/design/generated/table.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/table.cells.json'
import binding from '../../../ui-react/src/components/table/table.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A Table as the web binding draws a cell: the scroller in the cell's size, variant and tone,
 * holding a table with a caption, a head cell, a body row with one cell (in the cell's emphasis)
 * above a second row, and a footer. A hovered row is forced; a selected row is marked.
 */
async function draw(id: string): Promise<Drawn> {
  const [size, variant, tone, emphasis, state] = id.split('/')
  const probes: Record<string, HTMLElement> = {}
  const make = (tag: string, part: string, className: string) => {
    const node = document.createElement(tag)
    node.className = className
    probes[part] = document.createElement('i')
    node.append(probes[part])
    return node
  }
  const root = make('div', 'root', 'a63-Table-container')
  root.dataset.size = size
  root.dataset.variant = variant
  root.dataset.tone = tone
  const tableElement = make('table', 'table', 'a63-Table')
  const caption = make('caption', 'caption', 'a63-Table-caption')
  const header = document.createElement('thead')
  header.className = 'a63-Table-header'
  const headRow = document.createElement('tr')
  headRow.className = 'a63-Table-row'
  const head = make('th', 'head', 'a63-Table-head')
  headRow.append(head)
  header.append(headRow)
  const body = make('tbody', 'body', 'a63-Table-body')
  const row = make('tr', 'row', 'a63-Table-row')
  if (state === 'row-selected') row.dataset.state = 'selected'
  const cell = make('td', 'cell', 'a63-Table-cell')
  if (emphasis !== '-') cell.dataset.emphasis = emphasis
  row.append(cell)
  // A second row keeps the drawn row off the body's last row, whose divider the native sheet drops.
  const next = document.createElement('tr')
  next.className = 'a63-Table-row'
  body.append(row, next)
  const footer = make('tfoot', 'footer', 'a63-Table-footer')
  tableElement.append(caption, header, body, footer)
  root.append(tableElement)
  host.replaceChildren(root)
  if (state === 'row-hover') await force(row, ['hover'])
  return { elements: { root, table: tableElement, caption, head, body, row, cell, footer }, probes }
}

describe('Table golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 10 })
})
