// MdxSequence's golden cells (packages/design/generated/mdx-sequence.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/foundations/sequence/mdx-sequence.css'
import table from '../../../design/generated/mdx-sequence.cells.json'
import binding from '../../../mdx/src/foundations/sequence/mdx-sequence.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** One item of a sequence as the web binding draws it: the marker over its spine, then the body. */
function item() {
  const li = document.createElement('li')
  const marker = document.createElement('div')
  marker.className = 'mdx-sequence-marker'
  const spine = document.createElement('span')
  spine.className = 'mdx-sequence-spine'
  marker.append(spine)
  const body = document.createElement('div')
  body.className = 'mdx-sequence-body'
  const title = document.createElement('h3')
  title.className = 'mdx-sequence-title'
  title.textContent = 'Install the package'
  const text = document.createElement('div')
  text.className = 'mdx-sequence-text'
  const first = document.createElement('p')
  first.textContent = 'Add it to the app.'
  const last = document.createElement('p')
  last.textContent = 'Then import its styles.'
  text.append(first, last)
  body.append(title, text)
  li.append(marker, body)
  return { li, marker, spine, body, title, text, first, last }
}

/** A sequence of two items: the parts of the first, and the last item's body and spine. */
function draw(): Promise<Drawn> {
  const root = document.createElement('ol')
  root.className = 'mdx-sequence'
  const one = item()
  const two = item()
  root.append(one.li, two.li)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: {
      root,
      marker: one.marker,
      spine: one.spine,
      'last-spine': two.spine,
      body: one.body,
      'last-body': two.body,
      title: one.title,
      text: one.text,
      'text-first-child': one.first,
      'text-last-child': one.last,
    },
    probes: {},
  })
}

describe('MdxSequence golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
