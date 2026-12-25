import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { resetRoot, root } from '../test/apply-styles'

/*
 * The page tier (contracts/environment.css): the space around a region of a page grows at the sm
 * and md viewports and follows density, at the root and in a nested density scope alike; the page
 * widths follow neither.
 */

const steps = ['tight', 'default', 'loose', 'generous', 'spacious'] as const

const byViewport = [
  { name: 'phone', width: 390, px: [32, 64, 64, 80, 96] },
  { name: 'sm', width: 640, px: [32, 64, 64, 112, 128] },
  { name: 'md', width: 768, px: [32, 64, 80, 128, 160] },
]

const widths = {
  narrowest: 576,
  narrower: 672,
  narrow: 896,
  default: 1024,
  wide: 1152,
  wider: 1280,
  widest: 1408,
}

let host: HTMLElement

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
})

afterEach(() => {
  host.remove()
  resetRoot()
})

/** The px `width: var(<name>)` renders at inside the host. */
function px(name: string): number {
  const probe = document.createElement('div')
  probe.style.width = `var(${name})`
  host.appendChild(probe)
  return Number.parseFloat(getComputedStyle(probe).width)
}

const regions = () => steps.map(step => px(`--a63-spacing-region-${step}`))

describe('region spacing', () => {
  for (const { name, width, px: expected } of byViewport) {
    it(`takes the ${name} steps at ${width}px`, async () => {
      await page.viewport(width, 800)
      expect(regions()).toEqual(expected)
    })

    it(`follows a nested compact scope at ${width}px`, async () => {
      await page.viewport(width, 800)
      host.setAttribute('data-a63-density', 'compact')
      expect(regions()).toEqual(expected.map(value => value * 0.875))
    })

    it(`follows compact density on the root at ${width}px`, async () => {
      await page.viewport(width, 800)
      root().setAttribute('data-a63-density', 'compact')
      expect(regions()).toEqual(expected.map(value => value * 0.875))
    })
  }
})

describe('page widths', () => {
  it('are the seven named widths, in any density', () => {
    const read = () =>
      Object.fromEntries(Object.keys(widths).map(name => [name, px(`--a63-page-width-${name}`)]))
    expect(read()).toEqual(widths)
    host.setAttribute('data-a63-density', 'compact')
    expect(read()).toEqual(widths)
  })
})
