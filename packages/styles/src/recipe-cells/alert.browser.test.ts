// Alert's golden cells (packages/design/generated/alert.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/alert.cells.json'
import binding from '../../../ui-react/src/components/alert/alert.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The Alert as the web binding draws a cell: an icon slot, a title and a description. */
function draw(id: string): Promise<Drawn> {
  const [variant] = id.split('/')
  const part = (name: string) => {
    const element = document.createElement('div')
    element.className = `a63-Alert${name ? `-${name}` : ''}`
    element.dataset.slot = `alert${name ? `-${name}` : ''}`
    return element
  }
  const root = part('')
  root.dataset.variant = variant
  const icon = part('icon')
  const title = part('title')
  title.textContent = 'Saved'
  const description = part('description')
  description.textContent = 'Your changes are live.'
  const probe = document.createElement('i')
  root.append(icon, title, description, probe)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, icon, title, description }, probes: { root: probe } })
}

describe('Alert golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 40 })
})
