// PropertyRow's golden cells (packages/design/generated/property-row.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/property-row.cells.json'
import binding from '../../../ui-react/src/components/property-row/property-row.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A PropertyRow as the web binding draws a cell: the header (icon, label, value, actions) over a control. */
function draw(id: string): Promise<Drawn> {
  const [size, stateText] = id.split('/')
  const make = (tag: string, name: string) => {
    const made = document.createElement(tag)
    made.className = `a63-PropertyRow-${name}`
    return made
  }
  const root = document.createElement('div')
  root.className = 'a63-PropertyRow'
  Object.assign(root.dataset, { slot: 'property-row', size, orientation: 'vertical' })
  if (stateText === 'disabled') root.dataset.disabled = 'true'
  const header = make('div', 'header')
  const label = make('span', 'label')
  const icon = make('span', 'icon')
  const glyph = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  icon.append(glyph)
  label.append(icon, 'Density')
  const value = make('span', 'value')
  value.textContent = '0.42'
  const actions = make('span', 'actions')
  actions.append(document.createElement('button'), document.createElement('button'))
  header.append(label, value, actions)
  const control = make('div', 'control')
  control.append(document.createElement('input'))
  const probe = document.createElement('i')
  root.append(header, control, probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: {
      root,
      header,
      label,
      icon,
      'icon-glyph': glyph as unknown as HTMLElement,
      value,
      actions,
      control,
    },
    probes: { root: probe },
  })
}

describe('PropertyRow golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
