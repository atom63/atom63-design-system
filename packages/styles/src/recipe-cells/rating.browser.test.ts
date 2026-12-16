// Rating's golden cells (packages/design/generated/rating.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/rating.cells.json'
import binding from '../../../ui-react/src/components/rating/rating.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * Rating as the web binding draws a cell: one star in its row, a radio when it takes a score
 * (on when checked; hovered and focused states are forced) or a read-only image.
 */
async function draw(id: string): Promise<Drawn> {
  const [size, state] = id.split('/')
  const readOnly = state === 'read-only'
  const root = document.createElement('div')
  root.className = 'a63-Rating'
  Object.assign(root.dataset, { slot: 'rating', size })
  if (readOnly) root.dataset.readOnly = ''
  if (state === 'disabled') root.dataset.disabled = ''
  const item = document.createElement(readOnly ? 'span' : 'button')
  item.className = 'a63-Rating-item'
  item.dataset.slot = 'rating-item'
  if (!readOnly) item.role = 'radio'
  if (state === 'checked') item.dataset.on = ''
  const icon = document.createElement('span')
  icon.className = 'a63-Rating-icon'
  icon.dataset.slot = 'rating-icon'
  item.append(icon)
  root.append(item)
  const probes = {
    root: document.createElement('i'),
    item: document.createElement('i'),
    icon: document.createElement('i'),
  }
  root.append(probes.root)
  item.append(probes.item)
  icon.append(probes.icon)
  host.replaceChildren(root)
  if (state === 'hover') await force(item, ['hover'])
  if (state === 'focus-visible') await force(item, ['focus', 'focus-visible'])
  return { elements: { root, item, icon }, probes }
}

describe('Rating golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 12 })
})
