// WidgetCard's golden cells (packages/design/generated/widget-card.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/widgets/primitives/widget-card.css'
import table from '../../../design/generated/widget-card.cells.json'
import binding from '../../../ui-react/src/widgets/primitives/widget-card.binding.json'
import { checkCells, host, type Drawn } from './cells'

const element = (className: string) => {
  const node = document.createElement('div')
  node.className = className
  return node
}

/**
 * WidgetCard as the web binding draws a cell: the card inside a surface shell that carries the
 * footprint, a header in its own size with a titled start group and an end group, a text group
 * and a row.
 */
function draw(id: string): Promise<Drawn> {
  const [size, headerSize] = id.split('/')
  const shell = element('a63-WidgetSurface')
  shell.dataset.widgetSurfaceSize = size
  const root = element('a63-WidgetCard')
  const header = element('a63-WidgetCardHeader')
  header.dataset.size = headerSize
  const headerStart = element('a63-WidgetCardHeader-start')
  const headerEnd = element('a63-WidgetCardHeader-end')
  const title = element('a63-WidgetCardTitle')
  const titleIcon = element('a63-WidgetCardTitle-icon')
  const titleText = element('a63-WidgetCardTitle-text')
  titleText.textContent = 'GitHub'
  title.append(titleIcon, titleText)
  headerStart.append(title)
  header.append(headerStart, headerEnd)
  const textGroup = element('a63-WidgetCardTextGroup')
  const row = element('a63-WidgetCardRow')
  root.append(header, textGroup, row)
  shell.append(root)
  host.replaceChildren(shell)
  return Promise.resolve({
    elements: {
      root,
      header,
      'header-start': headerStart,
      'header-end': headerEnd,
      title,
      'title-icon': titleIcon,
      'title-text': titleText,
      'text-group': textGroup,
      row,
    },
    probes: {},
  })
}

describe('WidgetCard golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 5 })
})
