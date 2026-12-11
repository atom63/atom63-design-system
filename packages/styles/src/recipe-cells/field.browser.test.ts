// Field's golden cells (packages/design/generated/field.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/field.cells.json'
import binding from '../../../ui-react/src/components/field/field.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A field set as the web binding draws a cell: a legend, a group, and a field with every part. */
function draw(id: string): Promise<Drawn> {
  const [legendVariant, state] = id.split('/')
  const part = (name: string, tag = 'div') => {
    const element = document.createElement(tag)
    element.className = `a63-Field${name}`
    return element
  }
  const set = part('Set', 'fieldset')
  const legend = part('Legend', 'legend')
  legend.dataset.variant = legendVariant
  legend.textContent = 'Profile'
  const group = part('Group')
  const root = part('')
  if (state === 'invalid') root.dataset.invalid = 'true'
  if (state === 'disabled') root.dataset.disabled = 'true'
  const label = part('Label', 'label')
  label.textContent = 'Email'
  const content = part('Content')
  const title = part('Title')
  title.textContent = 'Updates'
  const description = part('Description', 'p')
  description.textContent = 'Weekly.'
  content.append(title, description)
  const separator = part('Separator')
  const separatorContent = document.createElement('span')
  separatorContent.className = 'a63-FieldSeparator-content'
  separatorContent.textContent = 'Or'
  separator.append(separatorContent)
  const error = part('Error')
  error.textContent = 'Enter an email.'
  const probe = document.createElement('i')
  root.append(label, content, separator, error, probe)
  group.append(root)
  set.append(legend, group)
  host.replaceChildren(set)
  return Promise.resolve({
    elements: {
      set,
      legend,
      group,
      root,
      content,
      label,
      title,
      description,
      separator,
      'separator-content': separatorContent,
      error,
    },
    probes: { root: probe },
  })
}

describe('Field golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 6 })
})
