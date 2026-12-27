// ChatSources' golden cells (packages/design/generated/chat-sources.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/chat-sources.cells.json'
import binding from '../../../ui-react/src/components/chat-sources/chat-sources.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const element = (
  tag: string,
  className: string,
  probes: Record<string, HTMLElement>,
  part: string
) => {
  const node = document.createElement(tag)
  node.className = className
  probes[part] = document.createElement('i')
  node.append(probes[part])
  return node
}

/**
 * ChatSources as the web binding draws a cell: the trigger with its icon, the list, and one
 * linked source with its icon, title and host. Hover and focus-visible are forced on the trigger
 * and on the linked source, the two places the binding draws them.
 */
async function draw(id: string): Promise<Drawn> {
  const probes: Record<string, HTMLElement> = {}
  const root = element('div', 'a63-ChatSources', probes, 'root')
  const [size, state] = id.split('/')
  root.dataset.size = size
  const trigger = element('button', 'a63-ChatSources-trigger', probes, 'trigger')
  const triggerIcon = element('span', 'a63-ChatSources-icon', probes, 'trigger-icon')
  trigger.prepend(triggerIcon)
  const content = element('ul', 'a63-ChatSources-list', probes, 'content')
  const source = element('a', 'a63-ChatSource-link', probes, 'source')
  source.setAttribute('href', '#')
  const icon = element('span', 'a63-ChatSource-icon', probes, 'icon')
  const title = element('span', 'a63-ChatSource-title', probes, 'title')
  const description = element('span', 'a63-ChatSource-description', probes, 'description')
  source.append(icon, title, description)
  const row = document.createElement('li')
  row.className = 'a63-ChatSource'
  row.append(source)
  content.append(row)
  root.append(trigger, content)
  host.replaceChildren(root)
  if (state === 'hover') await force([trigger, source], ['hover'])
  if (state === 'focus-visible') await force([trigger, source], ['focus', 'focus-visible'])
  return {
    elements: {
      root,
      trigger,
      'trigger-icon': triggerIcon,
      content,
      source,
      icon,
      title,
      description,
    },
    probes,
  }
}

describe('ChatSources golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
