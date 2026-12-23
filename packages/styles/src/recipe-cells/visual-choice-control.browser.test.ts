// VisualChoiceControl's golden cells (packages/design/generated/visual-choice-control.cells.json)
// against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/visual-choice-control.cells.json'
import binding from '../../../ui-react/src/theme/controls/visual-choice-control.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A VisualChoiceControl as the web binding draws a cell: the fieldset, the plate and one card with its name.
 * The card is chosen (data-state="checked") in the selected cell; hover, press and keyboard focus
 * are forced on it.
 */
async function draw(id: string): Promise<Drawn> {
  const root = document.createElement('fieldset')
  root.className = 'a63-VisualChoiceControl'
  const plate = document.createElement('span')
  plate.className = 'a63-VisualChoiceControl-plate'
  const option = document.createElement('button')
  option.type = 'button'
  option.className = 'a63-VisualChoiceControl-option'
  option.dataset.state = id === 'selected' ? 'checked' : 'unchecked'
  const label = document.createElement('span')
  label.className = 'a63-VisualChoiceControl-label'
  label.textContent = 'Auto'
  option.append(label)
  root.append(plate, option)
  host.replaceChildren(root)
  if (id === 'hover') await force(option, ['hover'])
  if (id === 'pressed') await force(option, ['active'])
  if (id === 'focus-visible') await force(option, ['focus', 'focus-visible'])
  return { elements: { root, plate, option, label }, probes: {} }
}

describe('VisualChoiceControl golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 5 })
})
