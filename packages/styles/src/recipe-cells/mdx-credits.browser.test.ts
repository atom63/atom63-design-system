// MdxCredits' golden cells (packages/design/generated/mdx-credits.cells.json) against Chromium; see
// ./cells.ts. The plate is the trigger's ::before.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/credits-block/credits-block.css'
import table from '../../../design/generated/mdx-credits.cells.json'
import binding from '../../../mdx/src/blocks/credits-block/credits-block.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const el = (tag: string, className: string) => {
  const node = document.createElement(tag)
  node.className = className
  return node
}

/** An open credits block as the web binding draws it; the trigger takes the cell's state. */
async function draw(id: string): Promise<Drawn> {
  const state = id.split('@')[0]
  const root = el('div', 'mdx-credits')
  const separator = el('div', 'mdx-credits-separator')
  const trigger = el('button', 'mdx-credits-trigger')
  const label = el('h4', 'mdx-credits-label')
  label.textContent = 'Credits'
  const toggle = el('div', 'mdx-credits-toggle')
  const icon = el('span', 'mdx-credits-icon')
  toggle.append(icon)
  trigger.append(label, toggle)
  const list = el('dl', 'mdx-credits-list')
  const entry = el('div', 'mdx-credits-entry')
  const role = el('dt', 'mdx-credits-role')
  role.textContent = 'Design'
  const value = el('dd', 'mdx-credits-value')
  value.textContent = 'You Zhang'
  entry.append(role, value)
  list.append(entry)
  root.append(separator, trigger, list)
  host.replaceChildren(root)
  if (state === 'hover') await force(trigger, ['hover'])
  if (state === 'pressed') await force(trigger, ['active'])
  return {
    elements: {
      root,
      separator,
      trigger,
      plate: trigger,
      label,
      toggle,
      icon,
      list,
      entry,
      role,
      value,
    },
    probes: {},
    pseudos: { plate: { element: trigger, pseudo: '::before' } },
  }
}

describe('MdxCredits golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 20 })
})
