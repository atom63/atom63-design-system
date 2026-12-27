// ChatSteps' golden cells (packages/design/generated/chat-steps.cells.json) against Chromium; see
// ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/chat-steps.cells.json'
import binding from '../../../ui-react/src/components/chat-steps/chat-steps.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * ChatSteps as the web binding draws a cell: the trigger, then the list with the cell's step
 * before a last one, so the cell's step has the hairline. The status goes on the step; hover and
 * focus are forced on the trigger, open is the trigger's attribute.
 */
async function draw(id: string): Promise<Drawn> {
  const [size, status, state] = id.split('/')
  const el = (tag: string, className: string, slot?: string) => {
    const element = document.createElement(tag)
    element.className = className
    if (slot) element.dataset.slot = slot
    return element
  }
  const root = el('div', 'a63-ChatSteps', 'chat-steps')
  root.dataset.size = size
  const trigger = el('button', 'a63-ChatSteps-trigger', 'chat-steps-trigger') as HTMLButtonElement
  trigger.type = 'button'
  trigger.textContent = 'Searched 3 sources'
  if (state === 'open') trigger.dataset.panelOpen = ''
  const content = el('ol', 'a63-ChatSteps-list')
  const step = (stepStatus: string) => {
    const item = el('li', 'a63-ChatStep', 'chat-step')
    item.dataset.status = stepStatus
    const icon = el('span', 'a63-ChatStep-icon', 'chat-step-icon')
    const body = el('span', 'a63-ChatStep-body')
    const title = el('span', 'a63-ChatStep-title')
    title.textContent = 'Read the release notes'
    const description = el('span', 'a63-ChatStep-description', 'chat-step-description')
    description.textContent = 'docs/releases.md'
    body.append(title, description)
    item.append(icon, body)
    return { item, icon, title, description }
  }
  const drawn = step(status)
  content.append(drawn.item, step('pending').item)
  root.append(trigger, content)
  const probe = document.createElement('i')
  root.append(probe)
  host.replaceChildren(root)
  if (state === 'hover' || state === 'focus-visible') await force(trigger, [state])
  return {
    elements: {
      root,
      trigger,
      content,
      step: drawn.item,
      icon: drawn.icon,
      title: drawn.title,
      description: drawn.description,
    },
    probes: { root: probe },
    pseudos: { connector: { element: drawn.item, pseudo: '::after' } },
  }
}

describe('ChatSteps golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
