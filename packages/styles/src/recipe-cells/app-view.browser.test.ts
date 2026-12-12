// AppView's golden cells (packages/design/generated/app-view.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/app-view.cells.json'
import binding from '../../../ui-react/src/components/app-view/app-view.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * An AppView as the web binding draws a cell, with every region: the top bar, the body with the
 * rail, panel, main region and aside, the overlay and the docked bar. Its hover and focus belong
 * to the resize edges and the regions' native structure, so they leave the recipe's look as it is.
 */
function draw(id: string): Promise<Drawn> {
  const [layout, chrome, barDividers] = id.split('/')
  const region = (tag: string, slot: string) => {
    const made = document.createElement(tag)
    made.dataset.slot = `app-view-${slot}`
    return made
  }
  const root = document.createElement('div')
  root.className = 'a63-AppView'
  Object.assign(root.dataset, { slot: 'app-view', layout, chrome, scroll: 'region' })
  if (barDividers === 'hidden') root.dataset.barDividers = 'hidden'
  root.style.blockSize = '480px'
  const topBar = region('header', 'top-bar')
  topBar.textContent = 'Glyph Fill'
  const body = region('div', 'body')
  const rail = region('aside', 'rail')
  const panel = region('aside', 'panel')
  const main = region('main', 'main')
  const aside = region('aside', 'aside')
  const overlay = region('div', 'overlay')
  body.append(rail, panel, main, aside, overlay)
  const bottomBar = region('section', 'bottom-bar')
  bottomBar.append(document.createElement('button'), document.createElement('button'))
  const probe = document.createElement('i')
  root.append(topBar, body, bottomBar, probe)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: {
      root,
      'top-bar': topBar,
      body,
      content: body,
      rail,
      panel,
      main,
      aside,
      overlay,
      'bottom-bar': bottomBar,
    },
    probes: { root: probe, 'top-bar': topBar },
  })
}

describe('AppView golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 8 })
})
