// MdxScrollStage's golden cells (packages/design/generated/mdx-scroll-stage.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/scroll-stage/scroll-stage.css'
import table from '../../../design/generated/mdx-scroll-stage.cells.json'
import binding from '../../../mdx/src/blocks/scroll-stage/scroll-stage.binding.json'
import { checkCells, host, type Drawn } from './cells'

const el = (tag: string, className: string) => {
  const node = document.createElement(tag)
  node.className = className
  return node
}

/** A stage with both layouts as the web binding draws them: the stack, the columns, a step and the pinned media. */
function draw(): Promise<Drawn> {
  const root = el('div', 'mdx-scroll-stage')
  const stack = el('div', 'mdx-scroll-stage-stack')
  const media = el('div', 'mdx-scroll-stage-media')
  const stackedProse = el('div', 'mdx-scroll-stage-stacked-prose mdx-scroll-stage-prose')
  stackedProse.textContent = 'The source holds one value.'
  stack.append(media, stackedProse)
  const columns = el('div', 'mdx-scroll-stage-columns')
  const step = el('div', 'mdx-scroll-stage-step')
  const prose = el('div', 'mdx-scroll-stage-prose')
  prose.textContent = 'The build prints it for each renderer.'
  step.append(prose)
  const sticky = el('div', 'mdx-scroll-stage-sticky')
  columns.append(step, sticky)
  root.append(stack, columns)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, stack, columns, step, sticky, media, prose, 'stacked-prose': stackedProse },
    probes: {},
  })
}

describe('MdxScrollStage golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
