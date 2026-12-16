// CopyButton's golden cells (packages/design/generated/copy-button.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/copy-button.cells.json'
import binding from '../../../ui-react/src/components/copy-button/copy-button.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A CopyButton as the web binding draws a cell: the Button around the shared cell that holds the
 * copy glyph and the drawn check, with the check animating. Hover and press are forced on the
 * button.
 */
async function draw(id: string): Promise<Drawn> {
  const root = document.createElement('button')
  root.type = 'button'
  root.className = 'a63-Button a63-CopyButton a63-CopyButton--icon-only'
  Object.assign(root.dataset, { slot: 'button', variant: 'ghost', tone: 'muted', size: 'icon-sm' })
  const swap = document.createElement('span')
  swap.className = 'a63-CopyButton-swap'
  const svg = (className: string): HTMLElement => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    element.setAttribute('class', className)
    return element as unknown as HTMLElement
  }
  const icon = svg('a63-CopyButton-icon')
  const check = svg('a63-AnimatedCheck a63-CopyButton-check')
  check.dataset.animate = 'true'
  const stroke = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  stroke.setAttribute('class', 'a63-AnimatedCheck-path')
  check.append(stroke)
  swap.append(icon, check)
  const probe = document.createElement('i')
  root.append(swap, probe)
  host.replaceChildren(root)
  if (id === 'hover') await force(root, ['hover'])
  if (id === 'pressed') await force(root, ['active'])
  return {
    elements: { root, icon, check, 'check-stroke': stroke as unknown as HTMLElement },
    probes: { root: probe },
  }
}

describe('CopyButton golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 3 })
})
