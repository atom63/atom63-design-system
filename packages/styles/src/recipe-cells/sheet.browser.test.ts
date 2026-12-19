// Sheet's golden cells (packages/design/generated/sheet.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/sheet.cells.json'
import binding from '../../../ui-react/src/components/sheet/sheet.binding.json'
import { checkCells, host, type Drawn } from './cells'

const element = (className: string, slot: string) => {
  const node = document.createElement('div')
  node.className = className
  node.dataset.slot = slot
  return node
}

/**
 * A Sheet as the web binding draws a cell: the scrim beside the popup on the cell's side and in
 * its variant, the popup holding a header with a title and a description and a footer in the
 * cell's footer variant, and a second popup holding a panel. Entering and leaving mark the popup and the scrim as Base UI does; a
 * cell id ending `@sm` is drawn at that viewport width.
 */
function draw(id: string): Promise<Drawn> {
  const [side, variant, footerVariant, stateText] = id.split('/')
  const states = stateText.replace(/@.*$/, '').split('+')
  const backdrop = element('a63-Sheet-backdrop', 'sheet-backdrop')
  const root = element('a63-Sheet-popup', 'sheet-popup')
  Object.assign(root.dataset, { side, variant })
  for (const motion of ['starting', 'ending'])
    if (states.includes(motion)) {
      root.setAttribute(`data-${motion}-style`, '')
      backdrop.setAttribute(`data-${motion}-style`, '')
    }
  const header = element('a63-Sheet-header', 'sheet-header')
  const title = element('a63-Sheet-title', 'sheet-title')
  title.textContent = 'Edit profile'
  const description = element('a63-Sheet-description', 'sheet-description')
  description.textContent = 'Make changes to your profile.'
  header.append(title, description)
  const footer = element('a63-Sheet-footer', 'sheet-footer')
  footer.dataset.variant = footerVariant
  root.append(header, footer)
  // The panel goes in a popup of its own: beside a header the native sheet tightens both where
  // they meet, which the recipe leaves to it.
  const second = element('a63-Sheet-popup', 'sheet-popup')
  Object.assign(second.dataset, { side, variant })
  const panel = element('a63-Sheet-panel', 'sheet-panel')
  second.append(panel)
  const elements: Record<string, HTMLElement> = {
    root,
    backdrop,
    header,
    title,
    description,
    panel,
    footer,
  }
  const probes: Record<string, HTMLElement> = {}
  for (const [name, node] of Object.entries(elements)) {
    probes[name] = document.createElement('i')
    node.append(probes[name])
  }
  host.replaceChildren(backdrop, root, second)
  return Promise.resolve({ elements, probes })
}

describe('Sheet golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
