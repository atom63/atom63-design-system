// Progress's golden cells (packages/design/generated/progress.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/progress.cells.json'
import binding from '../../../ui-react/src/components/progress/progress.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The Progress as the web binding draws a cell: its state is an attribute on the indicator. */
function draw(id: string): Promise<Drawn> {
  const [tone, valueTone, stateText] = id.split('/')
  const states = stateText.split('+')
  const part = (tag: string, name: string) => {
    const element = document.createElement(tag)
    element.className = `a63-Progress${name ? `-${name}` : ''}`
    element.dataset.slot = `progress${name ? `-${name}` : ''}`
    return element
  }
  const root = part('div', '')
  root.dataset.tone = tone
  const label = part('span', 'label')
  label.textContent = 'Uploading'
  const track = part('div', 'track')
  const indicator = part('div', 'indicator')
  if (states.includes('indeterminate')) indicator.dataset.indeterminate = ''
  else indicator.style.width = states.includes('complete') ? '100%' : '42%'
  track.append(indicator)
  const value = part('span', 'value')
  value.dataset.tone = valueTone
  value.textContent = '42%'
  const probe = document.createElement('i')
  root.append(label, track, value, probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: { root, label, track, indicator, value },
    probes: { root: probe },
  })
}

describe('Progress golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 6 })
})
