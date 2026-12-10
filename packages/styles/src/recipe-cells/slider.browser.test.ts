// Slider's golden cells (packages/design/generated/slider.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/slider.cells.json'
import binding from '../../../ui-react/src/components/slider/slider.binding.json'
import { checkCells, host, type Drawn } from './cells'

const part = (className: string, slot: string) => {
  const element = document.createElement('div')
  element.className = className
  element.dataset.slot = slot
  return element
}

/** The Slider as the web binding draws a cell; focus is real keyboard input to the thumb's range input. */
async function draw(id: string): Promise<Drawn> {
  const [tone, orientation, stateText] = id.split('/')
  const states = stateText.split('+')
  const root = part('a63-Slider', 'slider')
  Object.assign(root.dataset, { tone, orientation })
  if (states.includes('disabled')) root.dataset.disabled = ''
  const control = part('a63-Slider-control', 'slider-control')
  const track = part('a63-Slider-track', 'slider-track')
  const indicator = part('a63-Slider-indicator', 'slider-indicator')
  const thumb = part('a63-Slider-thumb', 'slider-thumb')
  if (states.includes('dragging')) {
    root.dataset.dragging = ''
    thumb.dataset.dragging = ''
  }
  const input = document.createElement('input')
  input.type = 'range'
  input.setAttribute('aria-label', 'Value')
  thumb.append(input)
  track.append(indicator, thumb)
  control.append(track)
  root.append(control)
  const elements = { root, control, track, indicator, thumb }
  const probes = Object.fromEntries(
    Object.entries(elements).map(([name, element]) => {
      const probe = document.createElement('i')
      element.append(probe)
      return [name, probe]
    })
  )
  // The host sizes the slider, so the recipe's own sizes are what Chromium reads on it.
  const frame = document.createElement('div')
  frame.style.cssText = orientation === 'vertical' ? '' : 'width:240px'
  frame.append(root)
  host.replaceChildren(frame)
  if (states.includes('focus-visible')) {
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return { elements, probes }
}

describe('Slider golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 30 })
})
