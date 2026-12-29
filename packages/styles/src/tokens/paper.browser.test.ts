// --a63-paper and --a63-paper-foreground draw physical paper: the sheet and its ink. Their
// one promise is that the screen's theme and mode never reach them, unlike the surface and
// text roles, which would turn a sheet dark or leave white ink on it. This also holds the
// tinted recipe the Colors page gives for coloured paper to AA text contrast on every hue.
import { afterEach, describe, expect, it } from 'vitest'

import manifest from '../../generated/atom63.tokens.json'
import { root } from '../test/apply-styles'

const THEMES = ['default', 'modern', 'aqua', 'macos', 'retro', 'terminal', 'windows'] as const
const MODES = ['light', 'dark'] as const

const canvas = document.createElement('canvas')
canvas.width = canvas.height = 1
const context = canvas.getContext('2d', { willReadFrequently: true })

/** The 8-bit sRGB colour a CSS colour value paints, read back from a canvas. */
function rgbOf(value: string): [number, number, number] {
  const probe = document.createElement('span')
  probe.style.color = value
  document.body.append(probe)
  const computed = getComputedStyle(probe).color
  probe.remove()
  if (!context) throw new Error('no 2d context')
  context.clearRect(0, 0, 1, 1)
  context.fillStyle = computed
  context.fillRect(0, 0, 1, 1)
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data
  return [r, g, b]
}

const linear = (value: number) => {
  const c = value / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const luminance = ([r, g, b]: [number, number, number]) =>
  0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(rgbOf(a)), luminance(rgbOf(b))].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const hues = [
  ...new Set(
    manifest.entries
      .map(entry => /^a63-category-([a-z]+)$/.exec(entry.name)?.[1])
      .filter((hue): hue is string => hue !== undefined)
  ),
]

afterEach(() => {
  root().removeAttribute('data-a63-theme')
  root().removeAttribute('data-a63-mode')
  root().classList.remove('dark', 'light')
})

describe('--a63-paper', () => {
  for (const theme of THEMES) {
    for (const mode of MODES) {
      it(`stays white with black ink in ${theme} ${mode}`, () => {
        if (theme !== 'default') root().setAttribute('data-a63-theme', theme)
        root().setAttribute('data-a63-mode', mode)
        root().classList.add(mode)
        expect(rgbOf('var(--a63-paper)')).toEqual([255, 255, 255])
        expect(rgbOf('var(--a63-paper-foreground)')).toEqual([0, 0, 0])
      })
    }
  }

  it('covers the whole category palette', () => {
    expect(hues.length).toBeGreaterThanOrEqual(17)
  })

  for (const hue of hues) {
    it(`holds 4.5:1 for ${hue} ink on ${hue} paper`, () => {
      const sheet = `color-mix(in oklch, var(--a63-category-${hue}) 50%, var(--a63-paper))`
      const ink = `color-mix(in oklch, var(--a63-category-${hue}) 25%, var(--a63-paper-foreground))`
      expect(contrast(ink, sheet)).toBeGreaterThanOrEqual(4.5)
    })
  }
})
