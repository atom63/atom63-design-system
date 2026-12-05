import { describe, expect, it } from 'vitest'

import { MODE_OPTIONS } from './options'
import { PERSONALIZATION_AXES, parsePersonalization } from './parse-personalization'
import type { PersonalizationState } from './types'

const defaults: PersonalizationState = {
  mode: 'system',
  theme: 'modern',
  brand: 'b1',
  surface: 'n1',
  surfaceTint: 0,
  typeScale: 'normal',
  radius: 'default',
  font: 'sans',
  os: 'macos',
  iconTheme: 'color',
  wallpaper: null,
}

describe('PERSONALIZATION_AXES', () => {
  it('lists the option ids in display order', () => {
    expect(PERSONALIZATION_AXES.mode).toEqual(MODE_OPTIONS.map(option => option.id))
    expect(PERSONALIZATION_AXES.theme).toEqual(['modern', 'aqua', 'retro', 'terminal'])
  })
})

describe('parsePersonalization', () => {
  it('keeps valid values and replaces invalid ones with the defaults', () => {
    expect(
      parsePersonalization(
        { theme: 'aqua', brand: 'b9', surfaceTint: 140, font: 42, wallpaper: 'dunes', extra: 1 },
        defaults
      )
    ).toEqual({ ...defaults, theme: 'aqua', surfaceTint: 100, wallpaper: 'dunes' })
  })

  it('parses a JSON string and falls back on bad input', () => {
    expect(parsePersonalization('{"mode":"dark"}', defaults)).toEqual({ ...defaults, mode: 'dark' })
    expect(parsePersonalization('{not json', defaults)).toBe(defaults)
    expect(parsePersonalization(null, defaults)).toBe(defaults)
    expect(parsePersonalization([1, 2], defaults)).toBe(defaults)
  })
})
