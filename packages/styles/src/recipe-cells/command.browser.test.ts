// Command's golden cells (packages/design/generated/command.cells.json) against Chromium; see
// ./cells.ts.
import { beforeAll, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import table from '../../../design/generated/command.cells.json'
import binding from '../../../ui-react/src/components/command/command.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A Command as the web binding draws a cell: the scrim, and the palette holding the field row
 * (icon, field with a placeholder, end), the tray with its list (a group label, a row with a
 * shortcut, a separator) and its empty message, and the footer. The highlighted and disabled
 * states go on the row; focus comes to the field by the keyboard.
 */
async function draw(id: string): Promise<Drawn> {
  const element = (tag: string, name: string) => {
    const made = document.createElement(tag)
    made.className = `a63-Command-${name}`
    return made
  }
  const backdrop = element('div', 'backdrop')
  const root = element('div', 'popup')
  const wrapper = element('div', 'input-wrapper')
  const icon = element('span', 'input-icon')
  const glyph = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  icon.append(glyph)
  const input = element('input', 'input') as HTMLInputElement
  input.placeholder = 'Search'
  input.setAttribute('aria-label', 'Search')
  const end = element('span', 'input-end')
  end.textContent = 'esc'
  wrapper.append(icon, input, end)
  const panel = element('div', 'panel')
  const list = element('div', 'list')
  const label = element('div', 'group-label')
  label.textContent = 'Pages'
  const item = element('div', 'item')
  item.textContent = 'Home'
  if (id === 'highlighted') item.dataset.highlighted = ''
  if (id === 'disabled') item.dataset.disabled = ''
  const shortcut = element('span', 'shortcut')
  shortcut.textContent = 'G H'
  item.append(shortcut)
  const separator = element('div', 'separator')
  const after = element('div', 'item')
  after.textContent = 'Work'
  list.append(label, item, separator, after)
  const empty = element('div', 'empty')
  empty.textContent = 'No results.'
  panel.append(list, empty)
  const footer = element('div', 'footer')
  footer.textContent = 'Enter to open'
  const probe = document.createElement('i')
  root.append(wrapper, panel, footer, probe)
  host.replaceChildren(backdrop, root)
  if (id === 'focus-visible') {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return {
    elements: {
      root,
      backdrop,
      'input-wrapper': wrapper,
      'input-icon': icon,
      'input-icon-glyph': glyph as unknown as HTMLElement,
      'input-end': end,
      input,
      panel,
      list,
      empty,
      'group-label': label,
      item,
      separator,
      shortcut,
      footer,
    },
    pseudos: {
      'input-fill': { element: wrapper, pseudo: '::before' },
      placeholder: { element: input, pseudo: '::placeholder' },
    },
    probes: { root: probe },
  }
}

describe('Command golden cells match Chromium', () => {
  // Wide enough that the editable floor (16px under 40rem) leaves the field at the palette's size.
  beforeAll(() => page.viewport(1024, 768))
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })

  it("draws a row's icon at 16px", async () => {
    await draw('highlighted')
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    icon.setAttribute('width', '24')
    icon.setAttribute('height', '24')
    host.querySelector('.a63-Command-item')?.prepend(icon)
    const { height, width } = getComputedStyle(icon)
    expect([width, height]).toEqual(['16px', '16px'])
  })

  // The recipe once scoped the shortcut to a row, and the footer's lost its type (#984).
  it('draws a shortcut in the footer as in a row', async () => {
    const { elements } = await draw('rest')
    const inRow = elements.shortcut as HTMLElement
    const inFooter = inRow.cloneNode(true) as HTMLElement
    ;(elements.footer as HTMLElement).append(inFooter)
    const type = (element: HTMLElement) => {
      const { color, fontFamily, fontSize, fontWeight, letterSpacing } = getComputedStyle(element)
      return { color, fontFamily, fontSize, fontWeight, letterSpacing }
    }
    expect(type(inFooter)).toEqual(type(inRow))
  })
})
