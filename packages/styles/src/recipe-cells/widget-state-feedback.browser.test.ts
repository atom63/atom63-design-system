// WidgetStateFeedback's golden cells (packages/design/generated/widget-state-feedback.cells.json)
// against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/widgets/state/widget-state-feedback.css'
import table from '../../../design/generated/widget-state-feedback.cells.json'
import binding from '../../../ui-react/src/widgets/state/widget-state-feedback.binding.json'
import { checkCells, host, type Drawn } from './cells'

const element = (tag: string, className: string) => {
  const node = document.createElement(tag)
  node.className = className
  return node
}

/**
 * WidgetStateFeedback as the web binding draws a cell: the state in its density and kind with
 * the badge and its icon, the title and description, the actions with the retry and details
 * glyphs, and the error details popover (in a portal, outside the root).
 */
function draw(id: string): Promise<Drawn> {
  const [density, kind] = id.split('/')
  const root = element('div', 'a63-WidgetStateFeedback')
  root.dataset.density = density
  root.dataset.state = kind
  const badge = element('span', 'a63-WidgetStateFeedback-badge')
  const icon = element('span', 'a63-WidgetStateFeedback-icon')
  badge.append(icon)
  const text = element('div', 'a63-WidgetStateFeedback-text')
  const title = element('p', 'a63-WidgetStateFeedback-title')
  title.textContent = 'Could not load'
  const description = element('p', 'a63-WidgetStateFeedback-description')
  description.textContent = 'Try again in a moment.'
  text.append(title, description)
  const actions = element('div', 'a63-WidgetStateFeedback-actions')
  const retryIcon = element('span', 'a63-WidgetStateFeedback-retryIcon')
  const detailsIcon = element('span', 'a63-WidgetStateFeedback-detailsIcon')
  actions.append(retryIcon, detailsIcon)
  root.append(badge, text, actions)
  const details = element('div', 'a63-WidgetErrorDetails')
  const detailsHeader = element('div', 'a63-WidgetErrorDetails-header')
  const detailsMessage = element('pre', 'a63-WidgetErrorDetails-message')
  detailsMessage.textContent = 'TypeError: failed to fetch'
  details.append(detailsHeader, detailsMessage)
  host.replaceChildren(root, details)
  return Promise.resolve({
    elements: {
      root,
      badge,
      icon,
      text,
      title,
      description,
      actions,
      'retry-icon': retryIcon,
      'details-icon': detailsIcon,
      details,
      'details-header': detailsHeader,
      'details-message': detailsMessage,
    },
    probes: {},
  })
}

describe('WidgetStateFeedback golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 4 })
})
