// ConnectedPanel's golden cells (packages/design/generated/connected-panel.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/connected-panel.cells.json'
import binding from '../../../ui-react/src/components/connected-panel/connected-panel.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A ConnectedPanel as the web binding draws a cell: the panel in the cell's variant (open when
 * the cell is), its trigger with an icon, a label and a chevron, and the open panel's header,
 * title, description and footer. The trigger's hover and focus are forced; a disabled trigger
 * is a disabled button.
 */
async function draw(id: string): Promise<Drawn> {
  const [variant, state] = id.split('/')
  const probes: Record<string, HTMLElement> = {}
  const make = (tag: string, part: string, className: string) => {
    const node = document.createElement(tag)
    node.className = className
    probes[part] = document.createElement('i')
    node.append(probes[part])
    return node
  }
  const root = make('div', 'root', 'a63-ConnectedPanel')
  root.dataset.variant = variant
  root.dataset.state = state === 'open' ? 'open' : 'closed'
  if (state === 'open') root.dataset.open = ''
  const trigger = make('button', 'trigger', 'a63-ConnectedPanel-trigger')
  if (trigger instanceof HTMLButtonElement) trigger.disabled = state === 'disabled'
  const icon = make('span', 'trigger-icon', 'a63-ConnectedPanel-trigger-icon')
  const label = make('span', 'trigger-label', 'a63-ConnectedPanel-trigger-label')
  const chevron = make('span', 'trigger-chevron', 'a63-ConnectedPanel-trigger-chevron')
  trigger.append(icon, label, chevron)
  const content = make('div', 'content', 'a63-ConnectedPanel-content')
  const header = make('div', 'header', 'a63-ConnectedPanel-header')
  const title = make('div', 'title', 'a63-ConnectedPanel-title')
  const description = make('div', 'description', 'a63-ConnectedPanel-description')
  const footer = make('div', 'footer', 'a63-ConnectedPanel-footer')
  header.append(title, description)
  content.append(header, footer)
  root.append(trigger, content)
  host.replaceChildren(root)
  if (state === 'hover') await force(trigger, ['hover'])
  if (state === 'focus-visible') await force(trigger, ['focus', 'focus-visible'])
  return {
    elements: {
      root,
      trigger,
      'trigger-icon': icon,
      'trigger-label': label,
      'trigger-chevron': chevron,
      content,
      header,
      title,
      description,
      footer,
    },
    probes,
  }
}

describe('ConnectedPanel golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 10 })
})
