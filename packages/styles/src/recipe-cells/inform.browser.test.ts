// The inform parts' golden cells (packages/design/generated/inform.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/components/dialog/dialog.css'
import '../../../ui-react/src/inform/surfaces/inform-parts.css'
import table from '../../../design/generated/inform.cells.json'
import binding from '../../../ui-react/src/inform/surfaces/inform-parts.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const element = (tag: string, className: string): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  return node
}

/**
 * The parts as a surface draws them in a cell: a banner row with its gutters, text block, actions
 * and thumbnail, and a dialog popup beside it for the dialog's title, both in the cell's severity.
 * Hover and focus are forced on the dismiss control.
 */
async function draw(id: string): Promise<Drawn> {
  const [severity, state] = id.split('/')
  const root = element('div', 'a63-InformBanner')
  root.dataset.severity = severity
  const row = element('div', 'a63-Inform-row')
  const slot = element('span', 'a63-Inform-slot a63-InformIconSlot')
  const icon = document.createElementNS(
    'http://www.w3.org/2000/svg',
    'svg'
  ) as unknown as HTMLElement
  slot.append(icon)
  const content = element('div', 'a63-Inform-content')
  const title = element('p', 'a63-Inform-title')
  title.textContent = 'Update ready'
  const body = element('p', 'a63-Inform-body')
  body.textContent = 'A new version is ready.'
  const actions = element('div', 'a63-InformActions')
  content.append(title, body, actions)
  const dismiss = element('button', 'a63-Inform-slot a63-InformDismissButton')
  const thumbnail = element('span', 'a63-InformThumbnail')
  row.append(slot, thumbnail, content, dismiss)
  root.append(row)
  const dialog = element('div', 'a63-Dialog-popup a63-InformDialog')
  dialog.dataset.severity = severity
  const dialogTitle = element('h2', 'a63-Dialog-title')
  dialogTitle.textContent = 'Update ready'
  const media = element('div', 'a63-InformMedia')
  dialog.append(media, dialogTitle)
  const probe = document.createElement('i')
  root.append(probe)
  host.replaceChildren(root, dialog)
  if (state === 'hover') await force(dismiss, ['hover'])
  if (state === 'focus-visible') await force(dismiss, ['focus-visible'])
  return {
    elements: {
      root,
      slot,
      icon,
      dismiss,
      row,
      content,
      title,
      'dialog-title': dialogTitle,
      body,
      actions,
      thumbnail,
      media,
    },
    probes: { root: probe },
  }
}

describe('Inform parts golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 12 })
})
