import { describe, expect, it } from 'vitest'

import { hslToRgb, rgbToHsl } from './hsl'

describe('hsl', () => {
  it('gives the hue as a share of a turn', () => {
    expect(rgbToHsl(255, 0, 0)).toEqual([0, 1, 0.5])
    expect(rgbToHsl(0, 255, 0)).toEqual([1 / 3, 1, 0.5])
    expect(rgbToHsl(0, 0, 255)).toEqual([2 / 3, 1, 0.5])
    expect(rgbToHsl(128, 128, 128)[1]).toBe(0)
  })

  it('brings a colour back to the same channels', () => {
    for (let r = 0; r <= 255; r += 15)
      for (let g = 0; g <= 255; g += 15)
        for (let b = 0; b <= 255; b += 15) expect(hslToRgb(...rgbToHsl(r, g, b))).toEqual([r, g, b])
  })
})
