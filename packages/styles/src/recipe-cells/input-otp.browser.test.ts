// InputOTP's golden cells (packages/design/generated/input-otp.cells.json) against Chromium; see ./cells.ts.
import { beforeAll, describe } from 'vitest'
import { page } from 'vitest/browser'

import table from '../../../design/generated/input-otp.cells.json'
import binding from '../../../ui-react/src/components/input-otp/input-otp.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * InputOTP as the web binding draws a cell: the row with its hidden input, one group of one box
 * (so the box keeps all four edges) and a separator. The current box is data-active, a refused
 * box aria-invalid, and a disabled code disables the input.
 */
function draw(id: string): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-InputOTP'
  root.dataset.slot = 'input-otp-container'
  const input = document.createElement('input')
  input.className = 'a63-InputOTP-input'
  input.disabled = id === 'disabled'
  const group = document.createElement('div')
  group.className = 'a63-InputOTP-group'
  const slot = document.createElement('div')
  slot.className = 'a63-InputOTP-slot'
  slot.dataset.slot = 'input-otp-slot'
  slot.dataset.active = String(id === 'current')
  if (id === 'invalid') slot.setAttribute('aria-invalid', 'true')
  group.append(slot)
  const separator = document.createElement('div')
  separator.className = 'a63-InputOTP-separator'
  separator.dataset.slot = 'input-otp-separator'
  root.append(input, group, separator)
  host.replaceChildren(root)
  const probes = {
    root: document.createElement('i'),
    slot: document.createElement('i'),
    separator: document.createElement('i'),
  }
  root.append(probes.root)
  slot.append(probes.slot)
  separator.append(probes.separator)
  return Promise.resolve({ elements: { root, slot, separator }, probes })
}

describe('InputOTP golden cells match Chromium', () => {
  // Wider than 40rem, where an editable control's font size is raised to 16px: the cells are
  // told at the root look.
  beforeAll(() => page.viewport(1024, 768))
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
