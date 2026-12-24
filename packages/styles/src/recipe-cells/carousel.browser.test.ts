// Carousel's golden cells (packages/design/generated/carousel.cells.json) against Chromium; see ./cells.ts.
import { afterEach, describe, expect, it } from 'vitest'

import table from '../../../design/generated/carousel.cells.json'
import binding from '../../../ui-react/src/components/carousel/carousel.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string) => {
  const node = document.createElement(tag)
  node.className = className
  return node
}

/**
 * A Carousel as the web binding draws a cell: the previous and next buttons, the pointer label and
 * three page dots, whose shape, tone and orientation go on the dots. A state goes on every part
 * that draws it (the buttons and the middle dot), forced through DevTools so the buttons and the
 * dot hold hover or focus at once; current marks the middle dot, disabled both buttons, and
 * cursor-active the root.
 */
async function draw(id: string): Promise<Drawn> {
  const [dotShape, dotTone, orientation, stateText] = id.split('/')
  const states = stateText.split('+')
  const root = element('div', 'a63-Carousel')
  Object.assign(root.dataset, { slot: 'carousel', orientation })
  if (states.includes('cursor-active'))
    root.classList.add('a63-Carousel--cursor-indicator', 'a63-Carousel--cursor-hidden')
  const nav = (direction: string) => {
    const button = element('button', 'a63-Carousel-nav')
    button.type = 'button'
    Object.assign(button.dataset, { direction, orientation })
    button.disabled = states.includes('disabled')
    return button
  }
  const previous = nav('prev')
  const next = nav('next')
  const cursor = element('div', 'a63-Carousel-cursor')
  const dots = element('div', 'a63-Carousel-dots')
  Object.assign(dots.dataset, { orientation, shape: dotShape, tone: dotTone })
  const dotButtons = [0, 1, 2].map(() => {
    const dot = element('button', 'a63-Carousel-dot')
    dot.type = 'button'
    return dot
  })
  const dot = dotButtons[1]
  if (states.includes('current')) dot.setAttribute('aria-current', 'true')
  dots.append(...dotButtons)
  // The probes read the slots, which all belong to the root.
  const probes = { root: document.createElement('i') }
  root.append(previous, next, cursor, dots, probes.root)
  host.replaceChildren(root)
  const forced = [
    ...(states.includes('hover') ? ['hover'] : []),
    ...(states.includes('focus-visible') ? ['focus', 'focus-visible'] : []),
  ]
  if (forced.length > 0) await force([previous, next, dot], forced)
  return {
    elements: { root, previous, next, cursor, dots, dot },
    probes,
    pseudos: { mark: { element: dot, pseudo: '::before' } },
  }
}

describe('Carousel golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })

  // They are round Buttons: round where a round Button is, even in a theme that squares its overlays
  // (Aqua once squared these controls too, #984), and square in the square themes (#1000).
  describe('take the corner of a round Button', () => {
    afterEach(() => document.documentElement.removeAttribute('data-a63-theme'))
    it.each([
      ['modern', true],
      ['aqua', true],
      ['retro', false],
      ['terminal', false],
    ])('%s', async (theme, round) => {
      document.documentElement.setAttribute('data-a63-theme', theme)
      const { elements } = await draw('round/neutral/horizontal/rest')
      for (const name of ['previous', 'next', 'cursor']) {
        const { width, borderTopLeftRadius } = getComputedStyle(elements[name])
        const radius = parseFloat(borderTopLeftRadius)
        if (round) expect(radius, name).toBeGreaterThanOrEqual(parseFloat(width) / 2)
        else expect(radius, name).toBe(0)
      }
    })
  })
})
