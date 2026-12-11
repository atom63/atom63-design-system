// Input's golden cells (packages/design/generated/input.cells.json) against Chromium; see
// ./cells.ts.
import { beforeAll, describe } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import table from '../../../design/generated/input.cells.json'
import binding from '../../../ui-react/src/components/input/input.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * An Input as the web binding draws a cell: an InputGroup box with its variant, size, invalid and
 * disabled marks, holding an addon with an icon, text and the text field. Hover and focus come by
 * real input: the pointer over the box, focus in the field.
 */
async function draw(id: string): Promise<Drawn> {
  const [variant, size, stateText] = id.split('/')
  const states = stateText.split('+')
  const control = document.createElement('div')
  control.className = 'a63-InputGroup'
  control.dataset.variant = variant
  control.dataset.size = size
  if (states.includes('invalid')) control.dataset.invalid = ''
  if (states.includes('disabled')) control.dataset.disabled = ''
  const addon = document.createElement('div')
  addon.className = 'a63-InputGroup-addon'
  const glyph = document.createElementNS(
    'http://www.w3.org/2000/svg',
    'svg'
  ) as unknown as HTMLElement
  addon.append(glyph)
  const text = document.createElement('span')
  text.className = 'a63-InputGroup-text'
  text.textContent = 'https://'
  const root = document.createElement('input')
  root.className = 'a63-Input-field'
  root.setAttribute('aria-label', 'Site')
  if (states.includes('disabled')) root.disabled = true
  const probe = document.createElement('i')
  control.append(addon, text, root, probe)
  host.replaceChildren(control)
  if (states.includes('hover')) await userEvent.hover(control)
  if (states.includes('focus-visible')) root.focus()
  return {
    elements: { root, control, addon, 'addon-glyph': glyph, text },
    probes: { control: probe },
  }
}

describe('Input golden cells match Chromium', () => {
  // Wider than 40rem, where an editable control's font size is raised to 16px: the cells are
  // told at the root look.
  beforeAll(() => page.viewport(1024, 768))
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
