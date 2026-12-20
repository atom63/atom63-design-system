// MdxKeyIdea's golden cells (packages/design/generated/mdx-key-idea.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/key-idea/key-idea.css'
import table from '../../../design/generated/mdx-key-idea.cells.json'
import binding from '../../../mdx/src/blocks/key-idea/key-idea.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A key idea as the web binding draws a cell: the frame, the label, the title and the body. */
function draw(): Promise<Drawn> {
  const root = document.createElement('aside')
  root.className = 'mdx-key-idea'
  const frame = document.createElement('div')
  frame.className = 'mdx-key-idea-frame'
  const label = document.createElement('div')
  label.className = 'mdx-key-idea-label'
  label.textContent = 'Key idea'
  const title = document.createElement('div')
  title.className = 'mdx-key-idea-title'
  title.textContent = 'Design systems are product generation rules'
  const body = document.createElement('div')
  body.className = 'mdx-key-idea-body'
  const strong = document.createElement('strong')
  strong.textContent = 'stable inputs'
  body.append('A useful system defines ', strong, '.')
  frame.append(label, title, body)
  root.append(frame)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, frame, label, title, body, 'body-strong': strong },
    probes: {},
  })
}

describe('MdxKeyIdea golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
