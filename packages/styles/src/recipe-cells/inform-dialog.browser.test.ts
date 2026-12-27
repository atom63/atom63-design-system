// InformDialog's golden cells (packages/design/generated/inform-dialog.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/components/dialog/dialog.css'
import '../../../ui-react/src/inform/surfaces/inform-dialog.css'
import table from '../../../design/generated/inform-dialog.cells.json'
import binding from '../../../ui-react/src/inform/surfaces/inform-dialog.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The dialog popup with its glyph row and text block. */
function draw(): Promise<Drawn> {
  const element = (className: string) => {
    const node = document.createElement('div')
    node.className = className
    return node
  }
  const root = element('a63-Dialog-popup a63-InformDialog')
  const row = element('a63-InformDialog-row')
  const text = element('a63-InformDialog-text')
  row.append(text)
  const probe = document.createElement('i')
  root.append(row, probe)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, row, text }, probes: { root: probe } })
}

describe('InformDialog golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 1 })
})
