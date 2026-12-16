// Form's golden cells (packages/design/generated/form.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/form.cells.json'
import binding from '../../../ui-react/src/components/form/form.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A form item as the web binding draws a cell: its label (marked in error when invalid), description and message. */
function draw(id: string): Promise<Drawn> {
  const item = document.createElement('div')
  item.className = 'a63-FormItem'
  item.dataset.slot = 'form-item'
  const label = document.createElement('label')
  label.className = 'a63-Label a63-FormLabel'
  label.dataset.error = String(id === 'invalid')
  label.textContent = 'Email'
  const description = document.createElement('p')
  description.className = 'a63-FormDescription'
  description.textContent = 'We never share it.'
  const message = document.createElement('p')
  message.className = 'a63-FormMessage'
  message.textContent = 'Enter an email address.'
  const probe = document.createElement('i')
  item.append(label, description, message, probe)
  host.replaceChildren(item)
  return Promise.resolve({
    elements: { item, label, description, message },
    probes: { item: probe },
  })
}

describe('Form golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 2 })
})
