// InformBanner's golden cells (packages/design/generated/inform-banner.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/inform/surfaces/inform-banner.css'
import table from '../../../design/generated/inform-banner.cells.json'
import binding from '../../../ui-react/src/inform/surfaces/inform-banner.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The InformBanner as the web binding draws a cell: icon slot, text block with actions, dismiss. */
function draw(id: string): Promise<Drawn> {
  const [severity] = id.split('/')
  const element = (tag: string, className: string) => {
    const node = document.createElement(tag)
    node.className = className
    return node
  }
  const root = element('div', 'a63-InformBanner')
  root.dataset.slot = 'inform-banner'
  root.dataset.severity = severity
  const icon = element('span', 'a63-InformIconSlot')
  const content = element('div', 'a63-Inform-content')
  const body = element('p', 'a63-Inform-body')
  body.textContent = 'A new version is ready.'
  const actions = element('div', 'a63-InformActions')
  content.append(body, actions)
  const dismiss = element('button', 'a63-InformDismissButton')
  const probe = document.createElement('i')
  root.append(icon, content, dismiss, probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, icon, content, actions, dismiss },
    probes: { root: probe },
  })
}

describe('InformBanner golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
