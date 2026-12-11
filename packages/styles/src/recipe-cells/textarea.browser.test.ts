// Textarea's golden cells (packages/design/generated/textarea.cells.json) against Chromium; see
// ./cells.ts.
import { beforeAll, describe } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import table from '../../../design/generated/textarea.cells.json'
import binding from '../../../ui-react/src/components/textarea/textarea.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * A Textarea as the web binding draws a cell: the styled box with its variant, size, invalid and
 * disabled marks, and the text field inside it. Hover and focus come by real input: the pointer
 * over the box, a click in the field.
 */
async function draw(id: string): Promise<Drawn> {
  const [variant, size, stateText] = id.split('/')
  const states = stateText.split('+')
  const control = document.createElement('div')
  control.className = 'a63-Textarea'
  control.dataset.variant = variant
  control.dataset.size = size
  if (states.includes('invalid')) control.dataset.invalid = ''
  if (states.includes('disabled')) control.dataset.disabled = ''
  const root = document.createElement('textarea')
  root.className = 'a63-Textarea-field'
  root.setAttribute('aria-label', 'Notes')
  if (states.includes('disabled')) root.disabled = true
  const probe = document.createElement('i')
  control.append(root, probe)
  host.replaceChildren(control)
  if (states.includes('hover')) await userEvent.hover(control)
  if (states.includes('focus-visible')) root.focus()
  return { elements: { root, control }, probes: { control: probe } }
}

describe('Textarea golden cells match Chromium', () => {
  // Wider than 40rem, where an editable control's font size is raised to 16px: the cells are
  // told at the root look.
  beforeAll(() => page.viewport(1024, 768))
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
