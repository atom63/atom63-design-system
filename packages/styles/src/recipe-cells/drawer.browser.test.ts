// Drawer's golden cells (packages/design/generated/drawer.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/drawer.cells.json'
import binding from '../../../ui-react/src/components/drawer/drawer.binding.json'
import { checkCells, host, type Drawn } from './cells'

const element = (className: string) => {
  const node = document.createElement('div')
  node.className = className
  return node
}

/**
 * A Drawer as the web binding draws a cell: the scrim beside the panel on the cell's edge, the
 * panel holding a handle, a header with a title and a description, a body and a footer in the
 * cell's footer variant. Dragging marks the panel and the scrim as Base UI does; a cell id ending
 * `@md` is drawn at that viewport width.
 */
function draw(id: string): Promise<Drawn> {
  const [direction, footerVariant, stateText] = id.split('/')
  const states = stateText.replace(/@.*$/, '').split('+')
  const overlay = element('a63-Drawer-overlay')
  const root = element('a63-Drawer-content')
  root.dataset.side = direction
  if (states.includes('dragging')) {
    root.dataset.swiping = ''
    overlay.dataset.swiping = ''
  }
  const handle = element('a63-Drawer-handle')
  const header = element('a63-Drawer-header')
  const title = element('a63-Drawer-title')
  title.textContent = 'Move to folder'
  const description = element('a63-Drawer-description')
  description.textContent = 'Choose where the file goes.'
  header.append(title, description)
  const body = element('a63-Drawer-body')
  const footer = element('a63-Drawer-footer')
  footer.dataset.variant = footerVariant
  root.append(handle, header, body, footer)
  const elements: Record<string, HTMLElement> = {
    root,
    overlay,
    handle,
    header,
    body,
    footer,
    title,
    description,
  }
  const probes: Record<string, HTMLElement> = {}
  for (const [name, node] of Object.entries(elements)) {
    probes[name] = document.createElement('i')
    node.append(probes[name])
  }
  host.replaceChildren(overlay, root)
  return Promise.resolve({ elements, probes })
}

describe('Drawer golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
