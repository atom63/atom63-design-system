// MdxDemoStage's golden cells (packages/design/generated/mdx-demo-stage.cells.json) against
// Chromium; see ./cells.ts. The Sheet's own sheet is loaded too: the controls sheet must outrank it.
import { describe } from 'vitest'

import '../../../ui-react/src/components/sheet/sheet.css'
import '../../../mdx/src/blocks/demo-stage/demo-stage.css'
import table from '../../../design/generated/mdx-demo-stage.cells.json'
import binding from '../../../mdx/src/blocks/demo-stage/demo-stage.binding.json'
import { checkCells, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: HTMLElement[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

/** A demo stage as the web binding draws it, with its controls panel and its controls sheet. */
function draw(): Promise<Drawn> {
  const headerEnd = el('div', 'mdx-demo-stage-header-end')
  const header = el('div', 'mdx-demo-stage-header', el('div', ''), headerEnd)
  const stage = el('div', 'mdx-demo-stage')
  const root = el('figure', 'demo-stage', header, stage)
  const panelProbe = el('span', '')
  const panel = el('div', 'mdx-demo-config-panel', panelProbe)
  const sheetProbe = el('span', '')
  const sheet = el(
    'div',
    'a63-Sheet-popup mdx-demo-config-panel mdx-demo-config-panel--sheet',
    sheetProbe
  )
  sheet.dataset.side = 'bottom'
  host.replaceChildren(root, panel, sheet)
  return Promise.resolve({
    elements: {
      root,
      header,
      'header-end': headerEnd,
      stage,
      'config-panel': panel,
      'config-sheet': sheet,
    },
    probes: { 'config-panel': panelProbe, 'config-sheet': sheetProbe },
  })
}

describe('MdxDemoStage golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
