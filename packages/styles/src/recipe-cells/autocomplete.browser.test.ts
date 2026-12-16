// Autocomplete's golden cells (packages/design/generated/autocomplete.cells.json) against Chromium; see ./cells.ts.
import { beforeAll, describe } from 'vitest'
import { page } from 'vitest/browser'

import table from '../../../design/generated/autocomplete.cells.json'
import binding from '../../../ui-react/src/components/autocomplete/autocomplete.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * An Autocomplete field as the web binding draws a cell: the group in the cell's size holding the
 * field (with a placeholder), a start icon and the trigger button, and the list's empty and status
 * copy. The field's and the trigger's hover and the field's focus are forced; an invalid field
 * carries aria-invalid; a disabled one is a disabled input (and its trigger a disabled button).
 */
async function draw(id: string): Promise<Drawn> {
  const [size, state] = id.split('/')
  const group = document.createElement('div')
  group.className = 'a63-Autocomplete-input-group'
  group.dataset.size = size
  const addon = document.createElement('span')
  addon.className = 'a63-Autocomplete-start-addon'
  const input = document.createElement('input')
  input.className = 'a63-Autocomplete-input'
  input.placeholder = 'Search'
  if (state === 'invalid') input.setAttribute('aria-invalid', 'true')
  const trigger = document.createElement('button')
  trigger.type = 'button'
  trigger.className = 'a63-Autocomplete-adornment'
  if (state === 'disabled') {
    input.disabled = true
    trigger.disabled = true
  }
  group.append(addon, input, trigger)
  const empty = document.createElement('div')
  empty.className = 'a63-Autocomplete-empty'
  empty.textContent = 'No results'
  const status = document.createElement('div')
  status.className = 'a63-Autocomplete-status'
  status.textContent = '3 results'
  const probe = document.createElement('i')
  group.append(probe)
  host.replaceChildren(group, empty, status)
  if (state === 'hover') await force([input, trigger], ['hover'])
  if (state === 'focus-visible') await force(input, ['focus', 'focus-visible'])
  return {
    elements: {
      root: group,
      input,
      placeholder: input,
      'start-addon': addon,
      adornment: trigger,
      empty,
      status,
    },
    // The field takes no children, so its own slots are read on the field itself.
    probes: { root: probe, input },
    pseudos: { placeholder: { element: input, pseudo: '::placeholder' } },
  }
}

describe('Autocomplete golden cells match Chromium', () => {
  // Wider than 40rem, where an editable control's font size is raised to 16px: the cells are
  // told at the root look.
  beforeAll(() => page.viewport(1024, 768))
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
