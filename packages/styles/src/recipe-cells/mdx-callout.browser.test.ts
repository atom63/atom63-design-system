// MdxCallout's golden cells (packages/design/generated/mdx-callout.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/callout/callout.css'
import table from '../../../design/generated/mdx-callout.cells.json'
import binding from '../../../mdx/src/blocks/callout/callout.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A callout with structure between two others, as the web binding draws a cell: its tone from
 * the cell id, and paragraphs and a list in its body. */
function draw(id: string): Promise<Drawn> {
  const [tone] = id.split('/')
  const root = document.createElement('div')
  root.className = 'callout'
  root.dataset.tone = tone
  const row = document.createElement('div')
  row.className = 'mdx-callout-row'
  const icon = document.createElement('div')
  icon.className = 'mdx-callout-icon'
  icon.textContent = '!'
  const content = document.createElement('div')
  content.className = 'mdx-callout-content'
  const title = document.createElement('div')
  title.className = 'mdx-callout-title'
  title.textContent = 'Heads up'
  const body = document.createElement('div')
  body.className = 'mdx-callout-body'
  const firstParagraph = document.createElement('p')
  firstParagraph.textContent = 'Check the consumer stylesheet first.'
  const paragraph = document.createElement('p')
  paragraph.textContent = 'Then the scan.'
  const itemGap = document.createElement('li')
  itemGap.textContent = 'One'
  const listItem = document.createElement('li')
  listItem.textContent = 'Two'
  const list = document.createElement('ul')
  list.append(itemGap, listItem)
  body.append(firstParagraph, paragraph, list)
  const actions = document.createElement('div')
  actions.className = 'mdx-callout-actions'
  content.append(title, body, actions)
  row.append(icon, content)
  const probe = document.createElement('i')
  root.append(row, probe)
  const flowFirst = document.createElement('div')
  flowFirst.className = 'callout'
  const flowLast = document.createElement('div')
  flowLast.className = 'callout'
  const flow = document.createElement('div')
  flow.append(flowFirst, root, flowLast)
  host.replaceChildren(flow)
  return Promise.resolve({
    elements: {
      root,
      row,
      icon,
      content,
      title,
      body,
      'titled-body': body,
      actions,
      flow: root,
      'flow-first': flowFirst,
      'flow-last': flowLast,
      paragraph,
      'first-paragraph': firstParagraph,
      list,
      'list-item-gap': itemGap,
      'list-item': listItem,
    },
    probes: { root: probe },
  })
}

describe('MdxCallout golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 20 })
})
