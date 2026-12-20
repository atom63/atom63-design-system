// MdxProse's golden cells (packages/design/generated/mdx-prose.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/foundations/prose/mdx-prose.css'
import table from '../../../design/generated/mdx-prose.cells.json'
import binding from '../../../mdx/src/foundations/prose/mdx-prose.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const el = (tag: string, className = '', ...children: Node[]): HTMLElement => {
  const node = document.createElement(tag)
  if (className) node.className = className
  node.append(...children)
  return node
}
const text = (value: string) => document.createTextNode(value)

/** An article as the MDX components map renders it, with one element per prose part; the hover
 * cell forces the link and a table row under a pointer through DevTools. */
async function draw(id: string): Promise<Drawn> {
  const flowFirst = el('p', 'mdx-body mdx-p', text('Opens the article.'))
  const h = [1, 2, 3, 4, 5, 6].map(level =>
    el(`h${level}`, `mdx-h${level}`, text(`Heading ${level}`))
  )
  const [h1, h2, h3, h4, h5, h6] = h as [
    HTMLElement,
    HTMLElement,
    HTMLElement,
    HTMLElement,
    HTMLElement,
    HTMLElement,
  ]
  const inlineLink = el('a', '', text('raw link'))
  inlineLink.setAttribute('href', '#raw')
  const link = el('a', 'mdx-link', text('link'))
  link.setAttribute('href', '#link')
  const strong = el('strong', 'mdx-strong', text('strong'))
  const emphasis = el('em', 'mdx-em', text('emphasis'))
  const deleted = el('del', 'mdx-del', text('deleted'))
  const inserted = el('ins', 'mdx-ins', text('inserted'))
  const inlineCode = el('code', 'mdx-inline-code', text('code'))
  const keyboard = el('kbd', 'mdx-kbd', text('K'))
  const mark = el('mark', 'mdx-mark', text('mark'))
  const subscript = el('sub', 'mdx-sub', text('2'))
  const superscript = el('sup', 'mdx-sup', text('2'))
  const abbreviation = el('abbr', 'mdx-abbr', text('DS'))
  const citation = el('cite', 'mdx-cite', text('Title'))
  const definition = el('dfn', 'mdx-dfn', text('term'))
  const time = el('time', 'mdx-time', text('Today'))
  const variable = el('var', 'mdx-var', text('x'))
  const sample = el('samp', 'mdx-samp', text('ok'))
  const output = el('output', 'mdx-output', text('63'))
  const paragraph = el(
    'p',
    'mdx-body mdx-p',
    inlineLink,
    link,
    strong,
    emphasis,
    deleted,
    inserted,
    inlineCode,
    keyboard,
    mark,
    subscript,
    superscript,
    abbreviation,
    citation,
    definition,
    time,
    variable,
    sample,
    output
  )
  const lead = el('p', 'mdx-lead', text('A lead.'))
  const probe = el('span')
  const small = el('p', 'mdx-small', text('Small print.'), probe)
  const secondary = el('span', 'mdx-text-secondary', text('Secondary.'))
  const blockCode = el('code', 'mdx-pre-code', text('const a = 1'))
  const codeBlock = el('pre', 'mdx-pre', blockCode)
  const quoteFirst = el('p', '', text('First.'))
  const quoteNext = el('p', '', text('Next.'))
  const quote = el('blockquote', 'mdx-blockquote', quoteFirst, quoteNext)
  const nestedItem = el('li', 'mdx-body', text('Nested'))
  const nested = el('ol', '', nestedItem)
  const itemGap = el('li', 'mdx-body', text('One'))
  const body = el('li', 'mdx-body', text('Two'), nested)
  const bullets = el('ul', 'mdx-ul', itemGap, body)
  const numbers = el('ol', 'mdx-ol', el('li', 'mdx-body', text('One')))
  const rule = el('hr', 'mdx-hr')
  const summary = el('summary', 'mdx-summary', text('More'))
  const afterSummary = el('p', '', text('Shown when open.'))
  const details = el('details', 'mdx-details', summary, afterSummary)
  const detailsFirst = el('p', '', text('No summary.'))
  const bare = el('details', 'mdx-details', detailsFirst)
  const rawStrong = el('strong', '', text('raw strong'))
  const rawDeleted = el('del', '', text('raw deleted'))
  const rawBody = el('p', '', text('A raw paragraph.'), rawStrong, rawDeleted)
  const flowItemFirst = el('div', 'mdx-flow-block', text('Opens the flow.'))
  const flowBlock = el('div', 'mdx-flow-block', text('Block.'))
  const flowComponent = el('div', 'mdx-flow-component', text('Component.'))
  const flowMedia = el('div', 'mdx-flow-media', text('Media.'))
  const flowMediaLg = el('div', 'mdx-flow-media-lg', text('Large media.'))
  const flowMediaSm = el('div', 'mdx-flow-media-sm', text('Small media.'))
  const flowItemLast = el('div', 'mdx-flow-media', text('Closes the flow.'))
  const flow = el(
    'div',
    '',
    flowItemFirst,
    flowBlock,
    flowComponent,
    flowMedia,
    flowMediaLg,
    flowMediaSm,
    flowItemLast
  )
  const calloutStack = el('div', 'callout', text('Second callout.'))
  const headCell = el('th', 'mdx-th', text('Name'))
  const headRow = el('tr', 'mdx-tr', headCell)
  const tableHead = el('thead', 'mdx-thead', headRow)
  const tableCell = el('td', 'mdx-td', text('Value'))
  const tableRow = el('tr', 'mdx-tr', tableCell)
  const tableLastRow = el('tr', 'mdx-tr', el('td', 'mdx-td', text('Last')))
  const tableCaption = el('caption', 'mdx-caption', text('A caption.'))
  const tableElement = el(
    'table',
    'mdx-table',
    tableCaption,
    tableHead,
    el('tbody', 'mdx-tbody', tableRow, tableLastRow)
  )
  const tableScroller = el('div', '', tableElement)
  tableScroller.dataset.slot = 'table-container'
  tableScroller.dataset.overflowing = ''
  const tableWrapper = el('div', 'mdx-table-wrapper', tableScroller)
  const flowLast = el('p', 'mdx-body mdx-p', text('Closes the article.'))
  const root = el(
    'article',
    'mdx',
    flowFirst,
    h1,
    h2,
    h3,
    h4,
    h5,
    h6,
    paragraph,
    lead,
    small,
    secondary,
    codeBlock,
    quote,
    bullets,
    numbers,
    rule,
    details,
    bare,
    rawBody,
    flow,
    el('div', 'callout', text('First callout.')),
    calloutStack,
    tableWrapper,
    flowLast
  )
  host.replaceChildren(root)
  if (id.split('@')[0] === 'hover') await force([link, tableRow], ['hover'])
  return {
    elements: {
      root,
      body,
      paragraph,
      lead,
      small,
      'text-secondary': secondary,
      heading: h2,
      h1,
      h2,
      h3,
      h4,
      h5,
      h6,
      'flow-first': flowFirst,
      'flow-last': flowLast,
      link,
      'inline-link': inlineLink,
      strong,
      emphasis,
      deleted,
      inserted,
      'inline-code': inlineCode,
      'code-block': codeBlock,
      'code-block-code': blockCode,
      'block-code': blockCode,
      quote,
      'quote-paragraph': quoteNext,
      'quote-paragraph-first': quoteFirst,
      list: bullets,
      'bullet-list': bullets,
      'numbered-list': numbers,
      'nested-list': nested,
      'list-item-gap': itemGap,
      rule,
      keyboard,
      details,
      'details-first': detailsFirst,
      'details-after-summary': afterSummary,
      summary,
      mark,
      subscript,
      superscript,
      abbreviation,
      citation,
      definition,
      time,
      variable,
      sample,
      output,
      'raw-body': rawBody,
      'raw-strong': rawStrong,
      'raw-deleted': rawDeleted,
      'flow-block': flowBlock,
      'flow-component': flowComponent,
      'flow-media': flowMedia,
      'flow-media-lg': flowMediaLg,
      'flow-media-sm': flowMediaSm,
      'flow-item-first': flowItemFirst,
      'flow-item-last': flowItemLast,
      'callout-stack': calloutStack,
      'table-wrapper': tableWrapper,
      'table-scroller': tableScroller,
      table: tableElement,
      'table-head': tableHead,
      'table-last-row': tableLastRow,
      'table-row': tableRow,
      'table-head-cell': headCell,
      'table-cell': tableCell,
      'table-caption': tableCaption,
    },
    probes: { root: probe },
  }
}

describe('MdxProse golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 2 })
})
