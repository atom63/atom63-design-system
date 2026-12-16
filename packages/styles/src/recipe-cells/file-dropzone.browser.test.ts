// FileDropzone's golden cells (packages/design/generated/file-dropzone.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/file-dropzone.cells.json'
import binding from '../../../ui-react/src/components/file-dropzone/file-dropzone.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const FLAGS: Record<string, string> = {
  dragging: 'dragging',
  invalid: 'invalid',
  busy: 'busy',
  disabled: 'disabled',
}

/**
 * FileDropzone as the web binding draws a cell: the zone in the cell's orientation with its icon,
 * label, description and covering input. Hover is forced on the zone and focus on the input.
 */
async function draw(id: string): Promise<Drawn> {
  const [orientation, state] = id.split('/')
  const root = document.createElement('div')
  root.className = 'a63-FileDropzone'
  Object.assign(root.dataset, { slot: 'file-dropzone', orientation })
  const flag = FLAGS[state]
  if (flag) root.dataset[flag] = ''
  const part = (className: string, slot: string) => {
    const node = document.createElement('span')
    node.className = className
    node.dataset.slot = slot
    return node
  }
  const icon = part('a63-FileDropzone-icon', 'file-dropzone-icon')
  const text = document.createElement('span')
  text.className = 'a63-FileDropzone-text'
  const label = part('a63-FileDropzone-label', 'file-dropzone-label')
  label.textContent = 'Drop files here'
  const description = part('a63-FileDropzone-description', 'file-dropzone-description')
  description.textContent = 'PNG or PDF'
  text.append(label, description)
  const input = document.createElement('input')
  input.type = 'file'
  input.className = 'a63-FileDropzone-input'
  root.append(icon, text, input)
  host.replaceChildren(root)
  const probes = {
    root: document.createElement('i'),
    icon: document.createElement('i'),
    label: document.createElement('i'),
    description: document.createElement('i'),
  }
  root.append(probes.root)
  icon.append(probes.icon)
  label.append(probes.label)
  description.append(probes.description)
  if (state === 'hover') await force(root, ['hover'])
  if (state === 'focus-visible') await force(input, ['focus', 'focus-visible'])
  return { elements: { root, icon, label, description }, probes }
}

describe('FileDropzone golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 14 })
})
