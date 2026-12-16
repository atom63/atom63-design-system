// Prose's golden cells (packages/design/generated/prose.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/prose.cells.json'
import binding from '../../../ui-react/src/components/prose/prose.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A Prose block as the web binding draws a cell: the root in the cell's size holding one of each
 * element it styles (a heading and an h6, strong and deleted text, a link, inline code and a key,
 * a code block that scrolls, a task list, a description list, a quote, a rule, a table, and a
 * figure with an image and its caption). The link's hover and the focus of the link and the code
 * block are forced; the list marker is read from the item's ::marker.
 */
async function draw(id: string): Promise<Drawn> {
  const [size, state] = id.split('/')
  const root = document.createElement('div')
  root.className = 'a63-Prose'
  root.dataset.size = size
  root.innerHTML = `
    <h2>Heading</h2><h6>Small heading</h6>
    <p><strong>Strong</strong> <del>deleted</del> <a href="#x">link</a> <code>code</code> <kbd>K</kbd></p>
    <pre data-prose-scroll tabindex="0"><code>const a = 1</code></pre>
    <ul><li><input type="checkbox" />Task</li><li>Item</li></ul>
    <dl><dt>Term</dt><dd>Detail</dd></dl>
    <blockquote><p>Quote</p></blockquote>
    <hr />
    <table><thead><tr><th>Head</th></tr></thead><tbody><tr><td>Cell</td></tr><tr><td>Last</td></tr></tbody></table>
    <figure><img alt="" width="8" height="8" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" /><figcaption>Caption</figcaption></figure>`
  const probe = document.createElement('i')
  root.append(probe)
  host.replaceChildren(root)
  const q = (selector: string) => {
    const node = root.querySelector<HTMLElement>(selector)
    if (!node) throw new Error(`no ${selector}`)
    return node
  }
  const link = q('a')
  const codeBlock = q('pre')
  if (state === 'hover') await force(link, ['hover'])
  if (state === 'focus-visible') await force([link, codeBlock], ['focus', 'focus-visible'])
  const item = q('li:nth-child(2)')
  return {
    elements: {
      root,
      heading: q('h2'),
      'heading-6': q('h6'),
      strong: q('strong'),
      deleted: q('del'),
      link,
      'inline-code': q('p > code'),
      keyboard: q('kbd'),
      'code-block': codeBlock,
      'scroll-region': codeBlock,
      'list-marker': item,
      'task-checkbox': q('li > input'),
      term: q('dt'),
      'description-detail': q('dd'),
      quote: q('blockquote'),
      rule: q('hr'),
      table: q('table'),
      cell: q('tbody tr:first-child td'),
      'header-cell': q('th'),
      media: q('img'),
      caption: q('figcaption'),
    },
    probes: { root: probe },
    pseudos: { 'list-marker': { element: item, pseudo: '::marker' } },
  }
}

describe('Prose golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
