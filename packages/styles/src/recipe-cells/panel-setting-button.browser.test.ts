// PanelSettingButton's golden cells (packages/design/generated/panel-setting-button.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/panel-setting-button.cells.json'
import binding from '../../../ui-react/src/components/panel-setting-button/panel-setting-button.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * PanelSettingButton as the web binding draws a cell: an outline Button with the tile's class and
 * its label, on when the cell is on; focus is forced. Disabled is drawn by Button's recipe, which
 * repaints these same slots (Button's own cells check it), so its cell draws the tile as it is
 * before Button's disabled rule: what this recipe gives it.
 */
async function draw(id: string): Promise<Drawn> {
  const root = document.createElement('button')
  root.type = 'button'
  root.className = 'a63-Button a63-PanelSettingButton'
  Object.assign(root.dataset, { slot: 'button', variant: 'outline', size: 'md' })
  if (id === 'on') root.dataset.active = ''
  const inner = document.createElement('span')
  inner.className = 'a63-Button-label'
  inner.dataset.slot = 'button-label'
  const label = document.createElement('span')
  label.className = 'a63-PanelSettingButton-label'
  label.dataset.slot = 'panel-setting-button-label'
  label.textContent = 'Wi-Fi'
  inner.append(label)
  root.append(inner)
  const probes = { root: document.createElement('i'), label: document.createElement('i') }
  root.append(probes.root)
  label.append(probes.label)
  host.replaceChildren(root)
  if (id === 'focus-visible') await force(root, ['focus', 'focus-visible'])
  return { elements: { root, label }, probes }
}

describe('PanelSettingButton golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 5 })
})
