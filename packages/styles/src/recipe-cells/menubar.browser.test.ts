// Menubar's golden cells (packages/design/generated/menubar.cells.json) against Chromium; see
// ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/menubar.cells.json'
import binding from '../../../ui-react/src/components/menubar/menubar.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A Menubar as the web binding draws a cell: the bar in its scroller with one title, marked open
 * or forced into hover or keyboard focus. The menus' own states are DropdownMenu's cells.
 */
async function draw(id: string): Promise<Drawn> {
  const [variant, state] = id.split('/')
  const scroller = document.createElement('div')
  scroller.className = 'a63-Menubar-scroller'
  const root = document.createElement('div')
  root.className = 'a63-Menubar'
  root.dataset.variant = variant
  root.setAttribute('role', 'menubar')
  const trigger = document.createElement('button')
  trigger.type = 'button'
  trigger.className = 'a63-Menubar-trigger'
  trigger.textContent = 'File'
  if (state === 'open') trigger.dataset.popupOpen = ''
  const probe = document.createElement('i')
  root.append(trigger, probe)
  scroller.append(root)
  host.replaceChildren(scroller)
  if (state === 'hover') await force(trigger, ['hover'])
  if (state === 'focus-visible') await force(trigger, ['focus', 'focus-visible'])
  return { elements: { root, trigger }, probes: { root: probe } }
}

describe('Menubar golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
