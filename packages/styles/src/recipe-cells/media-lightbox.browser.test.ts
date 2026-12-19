// MediaLightbox's golden cells (packages/design/generated/media-lightbox.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/media/media-lightbox/media-lightbox.css'
import table from '../../../design/generated/media-lightbox.cells.json'
import binding from '../../../ui-react/src/media/media-lightbox/media-lightbox.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * The viewer as the web binding draws a cell: a built-in control, a caller's icon, glass and
 * plain Buttons in the toolbar and the zoom cursor. Hover is forced on the control; paging is the
 * root's data-paging.
 */
async function draw(id: string): Promise<Drawn> {
  const element = (tag: string, className: string, data: Record<string, string> = {}) => {
    const node = document.createElement(tag)
    node.className = className
    Object.assign(node.dataset, data)
    return node
  }
  const root = element('div', '', { slot: 'media-lightbox' })
  if (id === 'paging') root.dataset.paging = ''
  const control = element('button', 'a63-media-lightbox-on-media')
  const toolbar = element('div', '', { slot: 'media-lightbox-toolbar' })
  const iconButton = element('button', 'a63-Button', { size: 'icon-sm', variant: 'ghost' })
  const glassButton = element('button', 'a63-Button', { size: 'sm', variant: 'glass' })
  const iconProbe = document.createElement('i')
  const glassProbe = document.createElement('i')
  iconButton.append(iconProbe)
  glassButton.append(glassProbe)
  const chromeButton = element('button', 'a63-Button', { size: 'sm', variant: 'outline' })
  toolbar.append(iconButton, glassButton, chromeButton)
  const cursor = element('div', 'a63-media-lightbox-zoom-cursor')
  const probe = document.createElement('i')
  root.append(control, toolbar, cursor, probe)
  host.replaceChildren(root)
  if (id === 'hover') await force(control, ['hover'])
  return {
    elements: {
      root,
      control,
      'toolbar-icon-button': iconButton,
      'glass-button': glassButton,
      'chrome-button': chromeButton,
      'zoom-cursor': cursor,
    },
    probes: { root: probe, 'toolbar-icon-button': iconProbe, 'glass-button': glassProbe },
  }
}

describe('MediaLightbox golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 3 })
})
