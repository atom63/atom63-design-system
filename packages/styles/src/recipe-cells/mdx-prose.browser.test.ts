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
  const variant = id.split('/')[0] ?? 'article'
  const rootClass = `mdx mdx-${variant}`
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
  const small = el('p', 'mdx-small', text('Small print.'))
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
  const taskCheckbox = el('input')
  taskCheckbox.setAttribute('type', 'checkbox')
  const taskItem = el('li', 'mdx-body task-list-item', taskCheckbox, text(' Done'))
  const tasks = el('ul', 'mdx-ul contains-task-list', taskItem)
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
  const tableProseCell = el('td', 'mdx-td', text('A sentence that may wrap.'))
  tableProseCell.dataset.prose = ''
  const tableRow = el('tr', 'mdx-tr', tableCell, tableProseCell)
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
  // The shared parts sit in a plain article, so the variant's own rules on direct children
  // (`.mdx-docs > p`) don't reach them; the variant's parts sit in a second article of that variant.
  const article = el(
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
    tasks,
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
  const width = (value: string) => {
    const node = el('div', '', text(value))
    node.dataset.mdxWidth = value
    return node
  }
  const column = width('column')
  const wide = width('wide')
  const bleed = width('bleed')
  const variantParts = variant === 'narrow' ? narrowParts() : variant === 'docs' ? docsParts() : {}
  const probe = el('span')
  const root = el(
    'article',
    rootClass,
    probe,
    column,
    wide,
    bleed,
    ...variantChildren(variantParts)
  )
  host.replaceChildren(article, root)
  if (id.split('/')[1]?.split('@')[0] === 'hover') await force([link, tableRow], ['hover'])
  return {
    elements: {
      root,
      child: variant === 'article' ? flowFirst : column,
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
      'task-item': taskItem,
      'task-checkbox': taskCheckbox,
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
      'table-cell-prose': tableProseCell,
      'table-caption': tableCaption,
      'width-column': column,
      'width-wide': wide,
      'width-bleed': bleed,
      ...variantParts.elements,
    },
    probes: { root: probe },
  }
}

type VariantParts = { children?: Node[]; elements?: Record<string, HTMLElement> }
const variantChildren = (parts: VariantParts): Node[] => parts.children ?? []

/** The narrow column's parts, each on its own child of a second narrow article. */
function narrowParts(): VariantParts {
  const child = el('section', '', text('Any child.'))
  const prose = el('dl', '', el('dt', '', text('Term')))
  const callout = el('div', 'callout', text('Callout.'))
  const portable = el('div', 'not-mdx', text('Portable.'))
  const heroHeading = el('h2', '', text('After the hero'))
  const heroParagraph = el('p', '', text('After the hero.'))
  const data = el('div', 'mdx-table-wrapper', text('Data.'))
  const example = el('div', 'example-container', text('Example.'))
  const figure = el('figure', '', text('Figure.'))
  const media = el('div', '', text('Media.'))
  media.dataset.media = ''
  const image = el('img')
  const imageParagraph = el('p', '', image)
  return {
    children: [
      child,
      prose,
      callout,
      portable,
      el('header', 'not-mdx', text('Hero')),
      heroHeading,
      el('header', 'not-mdx', text('Hero')),
      heroParagraph,
      data,
      example,
      figure,
      media,
      imageParagraph,
    ],
    elements: {
      child,
      'narrow-prose': prose,
      'narrow-callout': callout,
      'narrow-portable': portable,
      'narrow-hero-heading': heroHeading,
      'narrow-hero-paragraph': heroParagraph,
      'narrow-data': data,
      'narrow-example': example,
      'narrow-figure': figure,
      'narrow-media': media,
      'narrow-image-paragraph': imageParagraph,
    },
  }
}

/** The docs page's parts, in the order a reference page sets them. */
function docsParts(): VariantParts {
  const child = el('section', '', text('Any child.'))
  const firstH2 = el('h2', '', text('Opens the page'))
  const title = el('h1', '', text('Title'))
  const lead = el('p', '', text('Lead.'))
  const h2 = el('h2', '', text('Section'))
  const h2Paragraph = el('p', '', text('Under the section.'))
  const h3 = el('h3', '', text('Topic'))
  const h3Paragraph = el('p', '', text('Under the topic.'))
  const h4 = el('h4', '', text('Detail'))
  const paragraph = el('p', '', text('A paragraph with '), el('code', '', text('code')))
  const inlineCode = paragraph.lastChild as HTMLElement
  const itemGap = el('li', '', text('One'))
  const item = el('li', '', text('Two'))
  const paragraphList = el('ul', '', el('li', '', text('After a paragraph')))
  const listList = el('ol', '', el('li', '', text('After a list')))
  const listParagraph = el('p', '', text('After the lists.'))
  const list = el('ul', '', itemGap, item)
  const quote = el('blockquote', '', text('Quoted.'))
  const callout = el('div', 'callout', text('Callout.'))
  const calloutStack = el('div', 'callout', text('Second callout.'))
  const component = el('div', 'foundation-preview', text('Preview.'))
  const media = el('div', '', text('Media.'))
  media.dataset.media = ''
  const heroTitle = el('h1', '', text('Hero'))
  const heroLead = el('p', '', text('Hero lead.'))
  const hero = el('header', 'not-mdx', heroTitle, heroLead)
  const rule = el('hr')
  const headCell = el('th', '', text('Name'))
  const cell = el('td', '', text('Value'))
  const tableElement = el('table', '', el('tr', '', headCell), el('tr', '', cell))
  const table = el('div', 'mdx-table-wrapper', tableElement)
  const codeParagraph = el('p', '', text('After code.'))
  const codeH2 = el('h2', '', text('After code'))
  const codeH3 = el('h3', '', text('After code'))
  const notProseParagraph = el('p', '', text('Not prose.'))
  const apiTable = el('div', 'ds-api-table', text('API'))
  return {
    children: [
      firstH2,
      child,
      title,
      lead,
      h2,
      h2Paragraph,
      h3,
      h3Paragraph,
      h4,
      paragraph,
      paragraphList,
      listList,
      listParagraph,
      el('div', '', text('Breaks the run.')),
      list,
      quote,
      callout,
      calloutStack,
      component,
      media,
      hero,
      rule,
      table,
      el('div', 'code-block', text('code')),
      codeParagraph,
      el('div', 'code-block', text('code')),
      codeH2,
      el('div', 'code-block', text('code')),
      codeH3,
      el('div', 'not-prose', notProseParagraph),
      apiTable,
    ],
    elements: {
      child,
      'docs-first-h2': firstH2,
      'docs-title': title,
      'docs-lead': lead,
      'docs-h2': h2,
      'docs-h2-paragraph': h2Paragraph,
      'docs-h3': h3,
      'docs-h3-paragraph': h3Paragraph,
      'docs-h4': h4,
      'docs-paragraph': paragraph,
      'docs-inline-code': inlineCode,
      'docs-paragraph-list': paragraphList,
      'docs-list-list': listList,
      'docs-list-paragraph': listParagraph,
      'docs-list': list,
      'docs-list-item-gap': itemGap,
      'docs-list-item': item,
      'docs-quote': quote,
      'docs-callout': callout,
      'docs-callout-stack': calloutStack,
      'docs-component': component,
      'docs-media': media,
      'docs-hero': hero,
      'docs-hero-title': heroTitle,
      'docs-hero-lead': heroLead,
      'docs-rule': rule,
      'docs-table': table,
      'docs-table-element': tableElement,
      'docs-table-head-cell': headCell,
      'docs-table-cell': cell,
      'docs-code-paragraph': codeParagraph,
      'docs-code-h2': codeH2,
      'docs-code-h3': codeH3,
      'docs-not-prose-paragraph': notProseParagraph,
      'docs-api-table': apiTable,
    },
  }
}

describe('MdxProse golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 2 })
})
