// SegmentedControl's golden cells (packages/design/generated/segmented-control.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/segmented-control.cells.json'
import binding from '../../../ui-react/src/components/segmented-control/segmented-control.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A SegmentedControl as the web binding draws a cell: size, variant and tone on the root, and the
 * states on one segment (selected and disabled as attributes, hover and focus by real input).
 */
async function draw(id: string): Promise<Drawn> {
  const [size, variant, tone, stateText] = id.split('/')
  const states = stateText.split('+')
  const part = (tag: string, name: string) => {
    const element = document.createElement(tag)
    element.className = `a63-SegmentedControl${name ? `-${name}` : ''}`
    element.dataset.slot = `segmented-control${name ? `-${name}` : ''}`
    return element
  }
  const root = part('div', '')
  root.dataset.size = size
  root.dataset.variant = variant
  root.dataset.tone = tone
  const track = part('div', 'track')
  const indicator = part('span', 'indicator')
  const item = part('button', 'item') as HTMLButtonElement
  item.type = 'button'
  item.textContent = 'List'
  if (states.includes('selected')) item.dataset.checked = ''
  if (states.includes('disabled')) item.dataset.disabled = ''
  // The probes read the slots: the root's from inside the track, the segment's from inside it.
  const probes = { root: document.createElement('i'), item: document.createElement('i') }
  item.append(probes.item)
  track.append(indicator, item, probes.root)
  root.append(track)
  host.replaceChildren(root)
  if (states.includes('hover')) await userEvent.hover(item)
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return { elements: { root, track, indicator, item }, probes }
}

describe('SegmentedControl golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
