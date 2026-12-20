// MdxEditor's golden cells (packages/design/generated/mdx-editor.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/editor/mdx-editor.css'
import table from '../../../design/generated/mdx-editor.cells.json'
import binding from '../../../mdx/src/editor/mdx-editor.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: Element[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

/**
 * A source editor beside the preview's notes, as the web binding draws it: the highlighted
 * block and its band, the plain fallback, the editable source with its text area, and the
 * empty and error notes. Keyboard focus is forced on the text area.
 */
async function draw(id: string): Promise<Drawn> {
  const state = id.split('@')[0] || 'rest'
  const line = el('code', '')
  line.textContent = '# Title'
  const code = el('pre', '', line)
  const band = el('div', 'mdx-editor-band')
  const fallback = el('pre', 'mdx-editor-fallback')
  const textarea = el('textarea', '')
  const input = el('div', 'mdx-editor-input', textarea)
  const root = el('div', 'mdx-editor', band, code, fallback, input)
  const empty = el('div', 'mdx-editor-empty')
  const error = el('div', 'mdx-editor-error')
  host.replaceChildren(root, empty, error)
  if (state === 'focus-visible') await force(textarea, ['focus-visible'])
  return {
    elements: { root, band, code, line, fallback, input, empty, error },
    probes: { root },
  }
}

describe('MdxEditor golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 4 })
})
