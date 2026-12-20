// MdxMermaid's golden cells (packages/design/generated/mdx-mermaid.cells.json) against Chromium;
// see ./cells.ts. The Frame's stylesheet is loaded too: the header must outrank it.
import { describe } from 'vitest'

import '../../../ui-react/src/components/frame/frame.css'
import '../../../mdx/src/blocks/mermaid-diagram/mermaid-diagram.css'
import table from '../../../design/generated/mdx-mermaid.cells.json'
import binding from '../../../mdx/src/blocks/mermaid-diagram/mermaid-diagram.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: HTMLElement[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

/** A diagram with every part, as the web binding draws it, in the cell's state. */
async function draw(id: string): Promise<Drawn> {
  const [state = 'rest'] = id.split('@')[0].split('/')
  const title = el('p', 'mdx-mermaid-title')
  const placeholder = el('p', 'mdx-mermaid-diagram-label')
  const zoom = el('span', 'mdx-mermaid-zoom')
  const controls = el('div', 'mdx-mermaid-controls', zoom)
  const header = el('div', 'a63-Frame-header mdx-mermaid-header', title, placeholder, controls)
  const diagram = el('div', 'mdx-mermaid-diagram-box')
  const canvas = el('div', 'mdx-mermaid-canvas', diagram)
  const stage = el('div', 'mdx-mermaid-stage', canvas)
  stage.tabIndex = 0
  const errorText = el('p', 'mdx-mermaid-error-text')
  const errorSource = el('pre', 'mdx-mermaid-error-pre')
  const error = el('div', 'mdx-mermaid-error', errorText, errorSource)
  const rendering = el('output', 'mdx-mermaid-rendering')
  const scroll = el('div', 'mdx-mermaid-scroll', stage, error, rendering)
  const panel = el('div', 'a63-Frame-panel', scroll)
  const root = el('div', 'a63-Frame mermaid-diagram', header, panel)
  host.replaceChildren(root)
  if (state === 'focus-visible') await force(stage, ['focus-visible'])
  return {
    elements: {
      root,
      header,
      title,
      'placeholder-title': placeholder,
      controls,
      zoom,
      scroll,
      stage,
      canvas,
      diagram,
      error,
      'error-text': errorText,
      'error-source': errorSource,
      rendering,
    },
    probes: {},
  }
}

describe('MdxMermaid golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 4 })
})
