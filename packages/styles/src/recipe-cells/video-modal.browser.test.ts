// VideoModal's golden cells (packages/design/generated/video-modal.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/video-modal.cells.json'
import binding from '../../../ui-react/src/media/video-modal.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A VideoModal as the web binding draws a cell: the frame holding the preview, the trigger with
 * the glyph's plate, ring and glyph, the loading veil and its spinner, and the empty note. Hover
 * is forced on the frame, and keyboard focus on the trigger.
 */
async function draw(id: string): Promise<Drawn> {
  const states = id.split('+')
  const make = (tag: string, part: string) => {
    const node = document.createElement(tag)
    node.className = part === 'root' ? 'a63-VideoModal' : `a63-VideoModal-${part}`
    return node
  }
  const root = make('div', 'root')
  const preview = make('div', 'preview')
  const trigger = make('button', 'trigger') as HTMLButtonElement
  trigger.type = 'button'
  const plate = make('span', 'plate')
  const ring = make('span', 'ring')
  const glyph = make('span', 'glyph')
  ring.append(glyph)
  plate.append(ring)
  trigger.append(plate)
  const loading = make('div', 'loading')
  const spinner = make('span', 'spinner')
  loading.append(spinner)
  const empty = make('div', 'empty')
  root.append(preview, trigger, loading, empty)
  host.replaceChildren(root)
  if (states.includes('hover')) await force(root, ['hover'])
  if (states.includes('focus-visible')) await force(trigger, ['focus', 'focus-visible'])
  return {
    elements: { root, preview, trigger, plate, ring, glyph, loading, spinner, empty },
    probes: {},
  }
}

describe('VideoModal golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 3 })
})
