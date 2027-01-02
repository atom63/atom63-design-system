import { describe, expect, it } from 'vitest'
import {
  elastic,
  elasticScale,
  panRange,
  scaleAbout,
  unelastic,
  unelasticScale,
} from './zoom-physics'

describe('panRange', () => {
  it('stops larger media where its own edge meets the edge of the view', () => {
    expect(panRange(975, 390, 0)).toEqual({ max: 292.5, min: -292.5 })
  })

  it('shifts the range for media that does not sit in the middle of the view', () => {
    const { max, min } = panRange(900, 700, 30)
    // Leading edge on the view's start, trailing edge on its end.
    expect(30 + max - 450).toBe(-350)
    expect(30 + min + 450).toBe(350)
  })

  it('leaves media that fits in its own place', () => {
    expect(panRange(520, 664, 0)).toEqual({ max: 0, min: 0 })
    expect(panRange(520, 664, 40)).toEqual({ max: 0, min: 0 })
  })

  it('moves media that fits only as far as keeps it whole', () => {
    // 20px of room either side of the centre, and the media sits 50px off it.
    expect(panRange(660, 700, 50)).toEqual({ max: -30, min: -30 })
  })
})

describe('elastic', () => {
  const range = { max: 100, min: -100 }

  it('follows exactly inside the range', () => {
    expect(elastic(40, range, 390)).toBe(40)
  })

  it('stretches less and less past either end', () => {
    const near = elastic(150, range, 390) - 100
    const far = elastic(400, range, 390) - 100
    expect(near).toBeGreaterThan(0)
    expect(near).toBeLessThan(50)
    expect(far).toBeGreaterThan(near)
    expect(far).toBeLessThan(300 * (near / 50))
    expect(elastic(-150, range, 390)).toBeCloseTo(-100 - near)
  })

  it.each([-320, -100, 0, 99, 260])('is undone by unelastic at %i', value => {
    expect(unelastic(elastic(value, range, 390), range, 390)).toBeCloseTo(value)
  })
})

describe('elasticScale', () => {
  const range = { max: 4, min: 1 }

  it('shrinks a little below fit, and never to nothing', () => {
    expect(elasticScale(0.6, range)).toBeLessThan(1)
    expect(elasticScale(0.6, range)).toBeGreaterThan(0.6)
    expect(elasticScale(0.01, range)).toBeGreaterThan(0.5)
  })

  it('stretches a little past the largest scale', () => {
    expect(elasticScale(6, range)).toBeGreaterThan(4)
    expect(elasticScale(6, range)).toBeLessThan(6)
  })

  it.each([0.5, 1, 2.5, 4, 7])('is undone by unelasticScale at %d', scale => {
    expect(unelasticScale(elasticScale(scale, range), range)).toBeCloseTo(scale)
  })
})

describe('scaleAbout', () => {
  it('keeps the point under the pointer in place', () => {
    const current = { scale: 1.5, x: 20, y: -10 }
    const point = { x: 80, y: 40 }
    const next = scaleAbout(current, 3, point)
    expect((point.x - next.x) / 3).toBeCloseTo((point.x - current.x) / 1.5)
    expect((point.y - next.y) / 3).toBeCloseTo((point.y - current.y) / 1.5)
  })

  it('carries the media when the point itself moves', () => {
    const next = scaleAbout({ scale: 2, x: 0, y: 0 }, 2, { x: 10, y: 10 }, { x: 70, y: 10 })
    expect(next).toEqual({ scale: 2, x: 60, y: 0 })
  })
})
