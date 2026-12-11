// AlertDialog's golden cells (packages/design/generated/alert-dialog.cells.json) against
// Chromium; see ./cells.ts.
import { beforeAll, describe } from 'vitest'
import { page } from 'vitest/browser'

import table from '../../../design/generated/alert-dialog.cells.json'
import binding from '../../../ui-react/src/components/alert-dialog/alert-dialog.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * An AlertDialog as the web binding draws a cell: the backdrop beside the popup, which holds the
 * header (the media chip with its glyph, the title and the description) and the footer. The
 * variant and size go on the popup and the footer variant on the footer; entering and leaving go
 * on the popup and the backdrop before they are drawn, so no transition runs.
 */
async function draw(id: string): Promise<Drawn> {
  const [variant, size, footerVariant, stateText] = id.split('/')
  const states = stateText.split('+')
  const element = (tag: string, name: string) => {
    const made = document.createElement(tag)
    made.className = `a63-AlertDialog-${name}`
    return made
  }
  const backdrop = element('div', 'backdrop')
  const root = element('div', 'popup')
  root.dataset.variant = variant
  root.dataset.size = size
  for (const state of ['starting', 'ending'])
    if (states.includes(state))
      for (const made of [backdrop, root]) made.setAttribute(`data-${state}-style`, '')
  const header = element('div', 'header')
  const media = element('div', 'media')
  const glyph = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  media.append(glyph)
  const title = element('h2', 'title')
  title.textContent = 'Delete file?'
  const description = element('p', 'description')
  description.textContent = 'This cannot be undone.'
  header.append(media, title, description)
  const footer = element('div', 'footer')
  footer.dataset.variant = footerVariant
  const probe = document.createElement('i')
  root.append(header, footer, probe)
  host.replaceChildren(backdrop, root)
  return {
    elements: {
      root,
      backdrop,
      header,
      media,
      'media-glyph': glyph as unknown as HTMLElement,
      title,
      description,
      footer,
    },
    probes: { root: probe },
  }
}

describe('AlertDialog golden cells match Chromium', () => {
  // Wider than the phone breakpoint, where the popup becomes a bottom sheet, and narrower than
  // 48rem, where the type steps grow: the cells are told at the root look.
  beforeAll(() => page.viewport(700, 768))
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
