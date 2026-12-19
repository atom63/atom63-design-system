// Marquee's golden cells (packages/design/generated/marquee.cells.json) against Chromium; see
// ./cells.ts.
import { afterEach, describe } from 'vitest'
import { cdp } from 'vitest/browser'

import table from '../../../design/generated/marquee.cells.json'
import binding from '../../../ui-react/src/components/marquee/marquee.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const element = (className: string) => {
  const node = document.createElement('div')
  node.className = className
  return node
}

/** Emulates prefers-reduced-motion for the page, or clears it. */
async function reduceMotion(on: boolean) {
  await cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: on ? 'reduce' : '' }],
  })
}

/**
 * A Marquee as the web binding draws a cell: the strip in its orientation holding a track that
 * pauses on hover and the pause toggle. Paused marks the track, as the component does; hover
 * is forced on the strip for hover-paused; reduced motion is emulated for the page.
 */
async function draw(id: string): Promise<Drawn> {
  const [look, state = 'rest'] = id.replace(/@.*$/, '').split('/')
  const orientation = look === 'vertical' ? 'vertical' : 'horizontal'
  const root = element('a63-Marquee')
  root.dataset.orientation = orientation
  const track = element('a63-Marquee-track')
  track.dataset.orientation = orientation
  track.dataset.pauseOnHover = ''
  track.textContent = 'Item'
  const toggle = element('a63-Marquee-control')
  root.append(track, toggle)
  if (state === 'paused') track.dataset.paused = ''
  const elements: Record<string, HTMLElement> = { root, track, toggle }
  const probes: Record<string, HTMLElement> = {}
  for (const [name, node] of Object.entries(elements)) {
    probes[name] = document.createElement('i')
    node.append(probes[name])
  }
  host.replaceChildren(root)
  await reduceMotion(state === 'reduced-motion')
  if (state === 'hover-paused') await force(root, ['hover'])
  return { elements, probes }
}

afterEach(() => reduceMotion(false))

describe('Marquee golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 6 })
})
