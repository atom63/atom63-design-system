// MdxCodeBlock's golden cells (packages/design/generated/mdx-code-block.cells.json) against
// Chromium; see ./cells.ts. The Frame's stylesheet is loaded too: the panel must outrank it.
import { describe } from 'vitest'

import '../../../ui-react/src/components/frame/frame.css'
import '../../../mdx/src/blocks/code-block/code-block.css'
import table from '../../../design/generated/mdx-code-block.cells.json'
import binding from '../../../mdx/src/blocks/code-block/code-block.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: HTMLElement[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

/** A numbered code block as the web binding draws it, in the cell's variant and state. */
async function draw(id: string): Promise<Drawn> {
  const [variant = 'article', state = 'rest'] = id.split('@')[0].split('/')
  const line = el('span', 'line')
  line.textContent = 'const a = 1'
  const code = el('code', '', line)
  const pre = el('pre', 'shiki', code)
  const title = el('span', 'mdx-code-block-title')
  const lang = el('span', 'mdx-code-block-lang')
  const body = el('div', 'mdx-code-block-body', pre)
  const panel = el('div', 'a63-Frame-panel mdx-code-block-panel', body)
  panel.dataset.frameSurface = 'card'
  const viewport = el('div', 'code-block-viewport')
  const copy = el('button', 'code-block-copy')
  const root = el(
    'div',
    'code-block mdx-code-block code-block-embedded',
    title,
    lang,
    panel,
    viewport,
    copy
  )
  root.dataset.variant = variant
  root.dataset.numbered = ''
  host.replaceChildren(root)
  if (state === 'hover') await force(root, ['hover'])
  if (state === 'focus-visible') await force(copy, ['focus-visible'])
  return {
    elements: {
      root,
      title,
      lang,
      panel,
      body,
      viewport,
      code: pre,
      line,
      'gutter-line': line,
      copy,
    },
    probes: {},
    pseudos: { 'line-number': { element: line, pseudo: '::before' } },
  }
}

describe('MdxCodeBlock golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
