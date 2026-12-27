// The hosted widget shell's golden cells (packages/design/generated/widget-hosted-shell.cells.json)
// against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/widgets/runtime/widget-runtime.css'
import table from '../../../design/generated/widget-hosted-shell.cells.json'
import binding from '../../../ui-react/src/widgets/runtime/widget-runtime.binding.json'
import { checkCells, host, type Drawn } from './cells'

const element = (tag: string, className: string) => {
  const node = document.createElement(tag)
  node.className = className
  return node
}

/** The hosted shell as the web binding draws a cell: the host fallback with its glyph, and the error fallback's content, glyph and message. */
function draw(): Promise<Drawn> {
  const root = element('div', 'a63-WidgetHostFallback')
  const fallbackIcon = element('span', 'a63-WidgetContentFallback-icon')
  root.append(fallbackIcon)
  const errorContent = element('div', 'a63-WidgetHostErrorFallback-content')
  const errorIcon = element('span', 'a63-WidgetHostErrorFallback-icon')
  const errorMessage = element('p', 'a63-WidgetHostErrorFallback-message')
  errorMessage.textContent = 'This widget stopped.'
  errorContent.append(errorIcon, errorMessage)
  host.replaceChildren(root, errorContent)
  return Promise.resolve({
    elements: {
      root,
      'fallback-icon': fallbackIcon,
      'error-content': errorContent,
      'error-icon': errorIcon,
      'error-message': errorMessage,
    },
    probes: {},
  })
}

describe('Hosted widget shell golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1 })
})
