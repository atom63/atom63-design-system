// MdxFrameItem's golden cells (packages/design/generated/mdx-frame-item.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/foundations/frame/mdx-frame-item.css'
import table from '../../../design/generated/mdx-frame-item.cells.json'
import binding from '../../../mdx/src/foundations/frame/mdx-frame-item.binding.json'
import { checkCells, host, type Drawn } from './cells'

const el = (tag: string, className = '', ...children: Node[]): HTMLElement => {
  const node = document.createElement(tag)
  if (className) node.className = className
  node.append(...children)
  return node
}

/** An item as the web binding draws a cell: its heading row over a body with each kind of child. */
function draw(id: string): Promise<Drawn> {
  const [tone = 'neutral'] = id.split('/')
  const marker = el('span', 'mdx-frame-item-marker')
  const eyebrow = el('p', 'mdx-frame-item-eyebrow', document.createTextNode('Before'))
  const title = el('h3', 'mdx-frame-item-title', document.createTextNode('Local patch'))
  const heading = el('div', 'mdx-frame-item-heading', marker, el('div', '', eyebrow, title))
  const firstChild = el('div', 'code-block', document.createTextNode('a'))
  const inlineCode = el('code', '', document.createTextNode('x'))
  const paragraph = el('p', '', inlineCode)
  const listItem = el('li', '', document.createTextNode('one'))
  const list = el('ul', '', listItem)
  const codeBlock = el('div', 'code-block', document.createTextNode('b'))
  const pre = el('pre', '', document.createTextNode('c'))
  const lastChild = el('div', 'code-block', document.createTextNode('d'))
  const body = el(
    'div',
    'mdx-frame-item-body',
    firstChild,
    paragraph,
    list,
    codeBlock,
    pre,
    lastChild
  )
  const inner = el('div', 'mdx-frame-item-inner', heading, body)
  const root = el('div', `mdx-frame-item mdx-frame-item-${tone}`, inner)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: {
      root,
      inner,
      heading,
      marker,
      eyebrow,
      title,
      body,
      'body-paragraph': paragraph,
      'body-list': list,
      'body-list-item': listItem,
      'body-code-block': codeBlock,
      'body-first-code-block': firstChild,
      'body-last-code-block': lastChild,
      'body-inline-code': inlineCode,
      'body-pre': pre,
      'body-first-child': firstChild,
      'body-last-child': lastChild,
    },
    probes: {},
  })
}

describe('MdxFrameItem golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
