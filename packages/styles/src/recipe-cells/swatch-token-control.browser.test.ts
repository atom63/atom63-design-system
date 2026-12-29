// SwatchTokenControl's golden cells (packages/design/generated/swatch-token-control.cells.json)
// against Chromium; see ./cells.ts.
import { afterEach, describe, expect, it } from 'vitest'

import table from '../../../design/generated/swatch-token-control.cells.json'
import binding from '../../../ui-react/src/theme/controls/swatch-token-control.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A SwatchTokenControl as the web binding draws a cell: the tray, the plate, one option with its
 * radio and its swatch. Hover and keyboard focus are forced on the radio; the swatch follows its
 * hover.
 */
async function draw(id: string): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'a63-SwatchTokenControl'
  const plate = document.createElement('span')
  plate.className = 'a63-SwatchTokenControl-plate'
  const option = document.createElement('label')
  option.className = 'a63-SwatchTokenControl-option'
  const input = document.createElement('input')
  input.type = 'radio'
  input.className = 'a63-SwatchTokenControl-input'
  // The component's `appearance-none` utility; a native radio ignores the recipe's corners.
  input.style.appearance = 'none'
  const swatch = document.createElement('span')
  swatch.className = 'a63-SwatchTokenControl-swatch'
  option.append(input, swatch)
  root.append(plate, option)
  host.replaceChildren(root)
  if (id === 'hover') await force(input, ['hover'])
  if (id === 'focus-visible') await force(input, ['focus', 'focus-visible'])
  return { elements: { root, plate, option, input, swatch }, probes: {} }
}

describe('SwatchTokenControl golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 3 })

  // SegmentedControl's gel belongs to a bar one line tall; Aqua once stretched it over these cards.
  describe('keeps the tray free of gel in every theme', () => {
    afterEach(() => document.documentElement.removeAttribute('data-a63-theme'))
    it.each(['modern', 'aqua', 'macos', 'retro', 'terminal', 'windows'])('%s', async theme => {
      document.documentElement.setAttribute('data-a63-theme', theme)
      const { elements } = await draw('rest')
      expect(getComputedStyle(elements.root).backgroundImage).toBe('none')
    })
  })
})
