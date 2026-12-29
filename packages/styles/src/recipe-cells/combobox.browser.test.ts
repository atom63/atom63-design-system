// Combobox's golden cells (packages/design/generated/combobox.cells.json) against Chromium; see
// ./cells.ts.
import { beforeAll, describe } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import table from '../../../design/generated/combobox.cells.json'
import binding from '../../../ui-react/src/components/combobox/combobox.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A Combobox with several values as the web binding draws a cell: the chips frame (an InputGroup)
 * with its size, variant, invalid and disabled marks, holding the wrapping row of a chip with its remove
 * button and icon, then the text box. Hover comes by real input (the pointer over the remove
 * button); focus is forced on the text box and the chip together, which one keyboard could not
 * hold at once. The frame's box is Input's, so Input's cells hold its looks.
 */
async function draw(id: string): Promise<Drawn> {
  const [size, variant, stateText] = id.split('/')
  const states = stateText.split('+')
  const chips = document.createElement('div')
  chips.className = 'a63-InputGroup a63-Combobox-chips'
  chips.dataset.size = size
  chips.dataset.variant = variant
  if (states.includes('invalid')) chips.dataset.invalid = ''
  if (states.includes('disabled')) chips.dataset.disabled = ''
  const list = document.createElement('div')
  list.className = 'a63-Combobox-chips-list'
  const chip = document.createElement('span')
  chip.className = 'a63-Combobox-chip'
  chip.tabIndex = -1
  chip.textContent = 'Apple'
  const remove = document.createElement('button')
  remove.type = 'button'
  remove.className = 'a63-Combobox-chip-remove'
  remove.setAttribute('aria-label', 'Remove Apple')
  const icon = document.createElementNS(
    'http://www.w3.org/2000/svg',
    'svg'
  ) as unknown as HTMLElement
  remove.append(icon)
  // Reads the chip's own (Badge) slots.
  const probe = document.createElement('i')
  chip.append(remove, probe)
  const input = document.createElement('input')
  input.className = 'a63-Combobox-chips-input'
  input.setAttribute('aria-label', 'Fruits')
  if (states.includes('disabled')) input.disabled = true
  list.append(chip, input)
  // Reads the frame's slots: the corner its chips take.
  const frameProbe = document.createElement('i')
  chips.append(list, frameProbe)
  host.replaceChildren(chips)
  if (states.includes('hover')) await userEvent.hover(remove)
  if (states.includes('focus-visible')) await force([input, chip], ['focus', 'focus-visible'])
  return {
    elements: {
      chips,
      'chips-list': list,
      input,
      chip,
      'chip-remove': remove,
      'chip-remove-icon': icon,
    },
    probes: { chip: probe, chips: frameProbe },
  }
}

describe('Combobox golden cells match Chromium', () => {
  // Wider than 40rem, where an editable control's font size is raised to 16px: the cells are
  // told at the root look.
  beforeAll(() => page.viewport(1024, 768))
  checkCells(table, binding, draw, { atLeast: 20 })
})
