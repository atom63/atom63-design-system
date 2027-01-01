import { themeIds } from '@atom63/ui-foundation'
import { describe, expect, it } from 'vitest'

import { MODE_OPTIONS } from './options'
import { PERSONALIZATION_AXES, parsePersonalization, withColorNames } from './parse-personalization'
import type { PersonalizationState } from './types'

const defaults: PersonalizationState = {
  mode: 'system',
  theme: 'modern',
  brand: 'blue',
  surface: 'gray',
  surfaceTint: 0,
  typeScale: 'normal',
  radius: 'default',
  panel: 'solid',
  font: 'sans',
  os: 'macos',
  iconTheme: 'color',
  wallpaper: null,
}

describe('PERSONALIZATION_AXES', () => {
  it('lists the option ids in display order', () => {
    expect(PERSONALIZATION_AXES.mode).toEqual(MODE_OPTIONS.map(option => option.id))
    expect(PERSONALIZATION_AXES.theme).toEqual(['system', ...themeIds])
    expect(PERSONALIZATION_AXES.os).toEqual(['auto', 'macos', 'windows'])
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

  it('keeps a valid panel and falls back to solid, also when the defaults leave it out', () => {
    expect(parsePersonalization({ panel: 'translucent' }, defaults).panel).toBe('translucent')
    expect(parsePersonalization({ panel: 'glass' }, defaults).panel).toBe('solid')
    const { panel: _panel, ...older } = defaults
    expect(parsePersonalization({}, older).panel).toBe('solid')
  })

  it('parses a JSON string and falls back on bad input', () => {
    expect(parsePersonalization('{"mode":"dark"}', defaults)).toEqual({ ...defaults, mode: 'dark' })
    expect(parsePersonalization('{not json', defaults)).toBe(defaults)
    expect(parsePersonalization(null, defaults)).toBe(defaults)
    expect(parsePersonalization([1, 2], defaults)).toBe(defaults)
  })

  it('reads the old brand and surface ids as the color names that replaced them', () => {
    const old = { b1: 'blue', b2: 'orange', b3: 'green', b4: 'pink', b5: 'violet', b6: 'rose' }
    for (const [id, name] of Object.entries(old)) {
      expect(parsePersonalization(JSON.stringify({ brand: id }), defaults).brand).toBe(name)
    }
    const oldSurfaces = {
      n1: 'gray',
      n2: 'mauve',
      n3: 'slate',
      n4: 'sage',
      n5: 'olive',
      n6: 'sand',
    }
    for (const [id, name] of Object.entries(oldSurfaces)) {
      expect(parsePersonalization({ surface: id }, defaults).surface).toBe(name)
    }
  })
})

describe('withColorNames', () => {
  it('maps old ids in a partial state and leaves everything else alone', () => {
    expect(withColorNames({ brand: 'b3', theme: 'aqua' })).toEqual({
      brand: 'green',
      theme: 'aqua',
    })
    expect(withColorNames({ surface: 'n5' })).toEqual({ surface: 'olive' })
    const current = { brand: 'rose', surface: 'sand' } as const
    expect(withColorNames(current)).toBe(current)
  })
})
