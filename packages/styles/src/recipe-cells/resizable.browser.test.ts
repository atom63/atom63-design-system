// Resizable's golden cells (packages/design/generated/resizable.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/resizable.cells.json'
import binding from '../../../ui-react/src/components/resizable/resizable.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * The Resizable handle as the web binding draws a cell, with its grip, in a group of the cell's
 * direction: react-resizable-panels marks a dragged handle data-separator='active' and a disabled
 * one aria-disabled, and the pointer and keyboard states are forced.
 */
async function draw(id: string): Promise<Drawn> {
  const [orientation, state] = id.split('/')
  const group = document.createElement('div')
  group.className = 'a63-Resizable-group'
  group.dataset.panelGroupDirection = orientation
  group.style.width = '240px'
  group.style.height = '160px'
  const handle = document.createElement('div')
  handle.className = 'a63-Resizable-handle'
  handle.role = 'separator'
  handle.tabIndex = 0
  Object.assign(handle.dataset, { slot: 'resizable-handle', panelGroupDirection: orientation })
  handle.dataset.separator = state === 'dragging' ? 'active' : 'inactive'
  if (state === 'disabled') handle.setAttribute('aria-disabled', 'true')
  const grip = document.createElement('div')
  grip.className = 'a63-Resizable-handle-grip'
  handle.append(grip)
  const probes = { handle: document.createElement('i'), grip: document.createElement('i') }
  handle.append(probes.handle)
  grip.append(probes.grip)
  group.append(handle)
  host.replaceChildren(group)
  if (state === 'hover') await force(handle, ['hover'])
  if (state === 'focus-visible') await force(handle, ['focus', 'focus-visible'])
  return { elements: { handle, grip }, probes }
}

describe('Resizable golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 10 })
})
