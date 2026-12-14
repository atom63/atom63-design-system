// --a63-on-category-foreground is the white glyph on a solid category fill (an app-icon
// plate). Its description promises that every category hue, mixed 80% with 20%
// --a63-media-stage, gives it 3:1 (WCAG 1.4.11, non-text contrast). This holds that
// promise against the generated CSS, so a palette change cannot quietly break it.
import { describe, expect, it } from 'vitest'

import manifest from '../../generated/atom63.tokens.json'
import '../test/apply-styles'

const canvas = document.createElement('canvas')
canvas.width = canvas.height = 1
const context = canvas.getContext('2d', { willReadFrequently: true })

/** The colour a CSS colour value paints, in sRGB 0–1, read back from a canvas. */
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
  return [r / 255, g / 255, b / 255]
}

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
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

describe('--a63-on-category-foreground', () => {
  it('covers the whole category palette', () => {
    expect(hues.length).toBeGreaterThanOrEqual(17)
  })

  for (const hue of hues) {
    it(`holds 3:1 on ${hue} mixed 80% with the media stage`, () => {
      const fill = `color-mix(in oklch, var(--a63-category-${hue}) 80%, var(--a63-media-stage))`
      expect(contrast('var(--a63-on-category-foreground)', fill)).toBeGreaterThanOrEqual(3)
    })
  }
})
