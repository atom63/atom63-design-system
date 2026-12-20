// MdxComparisonPair's golden cells (packages/design/generated/mdx-comparison-pair.cells.json)
// against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/comparison-pair/comparison-pair.css'
import table from '../../../design/generated/mdx-comparison-pair.cells.json'
import binding from '../../../mdx/src/blocks/comparison-pair/comparison-pair.binding.json'
import { checkCells, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: HTMLElement[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

/** A comparison pair as the web binding draws it: the cell's side with its label row, and the footer. */
function draw(id: string): Promise<Drawn> {
  const [side] = id.split('/')
  const dot = el('span', 'mdx-comparison-dot')
  dot.dataset.side = side
  const badge = el('span', 'mdx-comparison-badge')
  badge.textContent = 'After'
  const labelRow = el('div', 'mdx-comparison-label-row', dot, badge)
  const stage = el('div', 'mdx-comparison-stage')
  const panel = el('div', 'mdx-comparison-panel', labelRow, stage)
  const switchLabel = el('label', 'mdx-comparison-switch-label')
  switchLabel.textContent = 'Slow motion'
  const footer = el('div', 'mdx-comparison-footer', switchLabel)
  const frame = el('div', 'mdx-comparison-frame', panel, footer)
  const root = el('figure', 'mdx-comparison-pair', frame)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: {
      root,
      frame,
      panel,
      'label-row': labelRow,
      dot,
      badge,
      stage,
      footer,
      'switch-label': switchLabel,
    },
    probes: {},
  })
}

describe('MdxComparisonPair golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
