// Switch's golden cells (packages/design/generated/switch.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/switch.cells.json'
import binding from '../../../ui-react/src/components/switch/switch.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/** The Switch as the web binding draws a cell: hover and focus are real input, a press is forced (`:active` alone, as a key press holds it). */
async function draw(id: string): Promise<Drawn> {
  const [size, stateText] = id.split('/')
  const states = stateText.split('+')
  const track = document.createElement('span')
  track.className = 'a63-Switch'
  track.role = 'switch'
  track.tabIndex = 0
  Object.assign(track.dataset, { slot: 'switch', size })
  if (states.includes('on')) track.dataset.checked = ''
  else track.dataset.unchecked = ''
  track.setAttribute('aria-checked', String(states.includes('on')))
  if (states.includes('disabled')) track.dataset.disabled = ''
  const thumb = document.createElement('span')
  thumb.className = 'a63-Switch-thumb'
  thumb.dataset.slot = 'switch-thumb'
  track.append(thumb)
  const probes = { root: document.createElement('i'), thumb: document.createElement('i') }
  track.append(probes.root)
  thumb.append(probes.thumb)
  host.replaceChildren(track)
  if (states.includes('hover')) await userEvent.hover(track)
  if (states.includes('pressed')) await force(track, ['active'])
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return { elements: { root: track, thumb }, probes }
}

describe('Switch golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 100 })
})
