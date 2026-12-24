// MdxResourceList's golden cells (packages/design/generated/mdx-resource-list.cells.json) against
// Chromium; see ./cells.ts. A `…@cq-xl` cell sits in a query container at the xl step. The hairline is the second item's ::before.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/resource-list/resource-list.css'
import table from '../../../design/generated/mdx-resource-list.cells.json'
import binding from '../../../mdx/src/blocks/resource-list/resource-list.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/** One row as the web binding draws it: the favicon (or its fallback tile), the name and note. */
function row(withFavicon: boolean) {
  const item = document.createElement('li')
  item.className = 'mdx-resource-item'
  const link = document.createElement('a')
  link.className = 'mdx-resource-row'
  link.href = '#'
  const favicon = document.createElement(withFavicon ? 'img' : 'span')
  favicon.className = withFavicon ? 'mdx-resource-favicon' : 'mdx-resource-favicon-fallback'
  const text = document.createElement('span')
  text.className = 'mdx-resource-text'
  const titleLine = document.createElement('span')
  titleLine.className = 'mdx-resource-title-line'
  const name = document.createElement('span')
  name.className = 'mdx-resource-name'
  name.textContent = 'Josh Comeau'
  const arrow = document.createElement('span')
  arrow.className = 'mdx-resource-arrow'
  titleLine.append(name, arrow)
  const note = document.createElement('span')
  note.className = 'mdx-resource-note'
  note.textContent = 'CSS and React · joshwcomeau.com'
  text.append(titleLine, note)
  link.append(favicon, text)
  item.append(link)
  return { item, link, favicon, text, titleLine, name, arrow, note }
}

/** The list in its frame and panel, two rows; the first row takes the cell's state. */
async function draw(id: string): Promise<Drawn> {
  const state = id.split('@')[0]
  const root = document.createElement('aside')
  root.className = 'resource-list'
  const frame = document.createElement('div')
  frame.className = 'mdx-resource-list-frame'
  const panel = document.createElement('div')
  panel.className = 'mdx-resource-list-panel'
  // The panel is the list's query container; here the harness gives each cell its container width.
  panel.style.containerType = 'normal'
  const list = document.createElement('ul')
  list.className = 'mdx-resource-list-grid'
  const one = row(true)
  const two = row(false)
  list.append(one.item, two.item)
  panel.append(list)
  frame.append(panel)
  root.append(frame)
  host.replaceChildren(root)
  if (state === 'hover') await force(one.link, ['hover'])
  if (state === 'focus-visible') await force(one.link, ['focus', 'focus-visible'])
  return {
    elements: {
      root,
      frame,
      panel,
      list,
      item: one.item,
      divider: two.item,
      row: one.link,
      favicon: one.favicon,
      'favicon-fallback': two.favicon,
      text: one.text,
      'title-line': one.titleLine,
      name: one.name,
      arrow: one.arrow,
      note: one.note,
    },
    probes: {},
    pseudos: { divider: { element: two.item, pseudo: '::before' } },
  }
}

describe('MdxResourceList golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 40 })
})
