import { afterEach, describe, expect, it } from 'vitest'

import { DEFAULT_SITE_APPEARANCE, readStoredAppearance } from './site-appearance'

afterEach(() => window.localStorage.clear())

describe('readStoredAppearance', () => {
  it('reads the old brand and surface ids a visit before the color names stored', () => {
    window.localStorage.setItem('ds-appearance', JSON.stringify({ brand: 'b2', surface: 'n3' }))
    expect(readStoredAppearance()).toEqual({
      ...DEFAULT_SITE_APPEARANCE,
      brand: 'orange',
      surface: 'slate',
    })
  })

  // The test browser is no Windows PC, so its own system is macOS.
  it.each([
    ['macos', 'system'],
    ['windows', 'windows'],
    ['aqua', 'aqua'],
  ])('reads a saved %s theme as %s, on the computer of the visitor', (theme, expected) => {
    window.localStorage.setItem('ds-appearance', JSON.stringify({ os: 'macos', theme, version: 1 }))
    expect(readStoredAppearance()).toEqual({ ...DEFAULT_SITE_APPEARANCE, theme: expected })
  })
  it('keeps the habits a visitor chose on the homepage, in any look', () => {
    window.localStorage.setItem(
      'ds-appearance',
      JSON.stringify({ os: 'windows', theme: 'aqua', version: 2 })
    )
    expect(readStoredAppearance()).toMatchObject({ os: 'windows', theme: 'aqua' })
  })
})
