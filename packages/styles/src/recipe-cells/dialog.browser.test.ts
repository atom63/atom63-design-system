// Dialog's golden cells (packages/design/generated/dialog.cells.json) against Chromium; see ./cells.ts.
import { beforeAll, describe } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import table from '../../../design/generated/dialog.cells.json'
import binding from '../../../ui-react/src/components/dialog/dialog.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A Dialog as the web binding draws a cell: the backdrop, then three popups that carry the size
 * and the entering and leaving attributes: one with the close button, one with the header, title,
 * description and footer, one with the panel. Apart, so the native rules that tighten a header
 * beside a close button or a panel, and a panel under a header, leave the recipe's values to be
 * read. Entering and leaving go on before the parts are drawn, so no transition runs. Hover and
 * a press are forced on the close button, and focus comes by the keyboard.
 */
async function draw(id: string): Promise<Drawn> {
  const [size, footerVariant, stateText] = id.split('/')
  const states = stateText.split('+')
  const element = (tag: string, name: string) => {
    const made = document.createElement(tag)
    made.className = `a63-Dialog-${name}`
    return made
  }
  const backdrop = element('div', 'backdrop')
  const popup = () => {
    const made = element('div', 'popup')
    made.dataset.size = size
    return made
  }
  const root = popup()
  const second = popup()
  const third = popup()
  for (const state of ['starting', 'ending'])
    if (states.includes(state))
      for (const made of [backdrop, root, second, third])
        made.setAttribute(`data-${state}-style`, '')
  const close = element('button', 'close-button') as HTMLButtonElement
  close.type = 'button'
  close.setAttribute('aria-label', 'Close')
  const glyph = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  close.append(glyph)
  const header = element('div', 'header')
  const title = element('h2', 'title')
  title.textContent = 'Rename file'
  const description = element('p', 'description')
  description.textContent = 'Choose a new name.'
  header.append(title, description)
  const panel = element('div', 'panel')
  panel.textContent = 'Body text.'
  const footer = element('div', 'footer')
  footer.dataset.variant = footerVariant
  const probe = document.createElement('i')
  root.append(close, probe)
  second.append(header, footer)
  third.append(panel)
  host.replaceChildren(backdrop, root, second, third)
  if (states.includes('hover')) await force(close, ['hover'])
  if (states.includes('pressed')) await force(close, ['active'])
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return {
    elements: {
      root,
      backdrop,
      'close-button': close,
      'close-button-glyph': glyph as unknown as HTMLElement,
      header,
      title,
      description,
      panel,
      footer,
    },
    probes: { root: probe },
  }
}

describe('Dialog golden cells match Chromium', () => {
  // Wider than the phone breakpoint, where the popup becomes a bottom sheet, and narrower than
  // 48rem, where the type steps grow: the cells are told at the root look.
  beforeAll(() => page.viewport(700, 768))
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
