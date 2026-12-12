// ScrollArea's golden cells (packages/design/generated/scroll-area.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/scroll-area.cells.json'
import binding from '../../../ui-react/src/components/scroll-area/scroll-area.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A ScrollArea as the web binding draws a cell: a focusable viewport, a vertical scrollbar with
 * its thumb, and the corner. Hover and scrolling are the attributes Base UI sets on the
 * scrollbar; focus comes by real keyboard input.
 */
async function draw(id: string): Promise<Drawn> {
  const states = id.split('+')
  const make = (name: string) => {
    const made = document.createElement('div')
    made.className = `a63-ScrollArea-${name}`
    return made
  }
  const root = document.createElement('div')
  root.className = 'a63-ScrollArea'
  root.style.height = '80px'
  const viewport = make('viewport')
  viewport.tabIndex = 0
  viewport.style.overflow = 'auto'
  viewport.textContent = 'Line '.repeat(80)
  const scrollbar = make('scrollbar')
  scrollbar.dataset.orientation = 'vertical'
  if (states.includes('hover')) scrollbar.dataset.hovering = ''
  if (states.includes('scrolling')) scrollbar.dataset.scrolling = ''
  const thumb = make('thumb')
  scrollbar.append(thumb)
  const corner = make('corner')
  const probe = document.createElement('i')
  root.append(viewport, scrollbar, corner, probe)
  host.replaceChildren(root)
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return { elements: { root, viewport, scrollbar, thumb, corner }, probes: { root: probe } }
}

describe('ScrollArea golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
