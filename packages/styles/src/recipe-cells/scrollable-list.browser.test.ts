// ScrollableList's golden cells (packages/design/generated/scrollable-list.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/scrollable-list.cells.json'
import binding from '../../../ui-react/src/components/scrollable-list/scrollable-list.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A ScrollableList as the web binding draws a cell: a list that drags (disabled when the cell is),
 * its ScrollArea viewport (dragging when the cell is), and one edge control with its Button chip,
 * on the start side for can-scroll-start and the end side otherwise, visible in those states. The
 * chip's slots are the Button's, read under the Button's prefix.
 */
async function draw(state: string): Promise<Drawn> {
  const make = <T extends HTMLElement>(
    node: T,
    className: string,
    probes?: Record<string, HTMLElement>,
    part?: string
  ) => {
    node.className = className
    if (probes && part) {
      probes[part] = document.createElement('i')
      node.append(probes[part])
    }
    return node
  }
  const probes: Record<string, HTMLElement> = {}
  const root = make(document.createElement('div'), 'a63-ScrollableList')
  root.dataset.draggable = ''
  if (state === 'disabled') root.dataset.disabled = ''
  const viewport = document.createElement('div')
  viewport.dataset.slot = 'scroll-area-viewport'
  if (state === 'dragging') viewport.dataset.dragging = 'true'
  const control = make(document.createElement('div'), 'a63-ScrollableList-control')
  control.dataset.side = state === 'can-scroll-start' ? 'start' : 'end'
  if (state === 'can-scroll-start' || state === 'can-scroll-end') control.dataset.visible = ''
  const button = make(
    document.createElement('button'),
    'a63-Button a63-ScrollableList-controlButton',
    probes,
    'control-button'
  )
  control.append(button)
  root.append(viewport, control)
  host.replaceChildren(root)
  return { elements: { root, viewport, control, 'control-button': button }, probes }
}

describe('ScrollableList golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
