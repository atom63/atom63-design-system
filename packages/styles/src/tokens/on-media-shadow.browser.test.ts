// The on-media shadows lift a bare mark or label off a photo or wallpaper. Each is a
// single shadow with no spread, so one token serves both `text-shadow` and
// `filter: drop-shadow()`, which take no spread: a spread there would invalidate the
// whole declaration and the mark would lose its shadow without any warning.
import { describe, expect, it } from 'vitest'

import { cssVar } from '../test/apply-styles'

const tokens = ['--a63-on-media-shadow', '--a63-on-media-shadow-strong'] as const

function computed(property: 'filter' | 'textShadow', value: string): string {
  const probe = document.createElement('span')
  probe.style[property] = value
  document.body.append(probe)
  const result = getComputedStyle(probe)[property]
  probe.remove()
  return result
}

describe('on-media shadows', () => {
  for (const token of tokens) {
    it(`${token} is a valid text-shadow and drop-shadow()`, () => {
      const value = cssVar(token)
      expect(value).not.toBe('')
      expect(computed('textShadow', `var(${token})`)).not.toBe('none')
      expect(computed('filter', `drop-shadow(var(${token}))`)).toMatch(/^drop-shadow\(/)
    })
  }

  it('the strong shadow reaches further than the tight one', () => {
    const blur = (token: string) => Number.parseFloat(cssVar(token).split(/\s+/)[2] ?? '0')
    expect(blur('--a63-on-media-shadow-strong')).toBeGreaterThan(blur('--a63-on-media-shadow'))
  })
})
