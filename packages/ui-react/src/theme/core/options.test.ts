import { themeIds } from '@atom63/ui-foundation'
import { describe, expect, it } from 'vitest'
import {
  BRAND_OPTIONS,
  FONT_OPTIONS,
  ICON_THEME_OPTIONS,
  MODE_OPTIONS,
  OS_OPTIONS,
  RADIUS_OPTIONS,
  SURFACE_OPTIONS,
  THEME_OPTIONS,
  TYPE_SCALE_OPTIONS,
} from './options'

describe('personalization option catalogs', () => {
  it('labels the retro theme "Retro"', () => {
    const retro = THEME_OPTIONS.find(o => o.id === 'retro')
    expect(retro).toBeDefined()
    expect(retro?.name).toBe('Retro')
    expect(THEME_OPTIONS.some(o => (o.id as string) === 'y2k')).toBe(false)
  })

  it('labels each brand and surface with its color name', () => {
    for (const option of [...BRAND_OPTIONS, ...SURFACE_OPTIONS].filter(o => o.id !== 'auto')) {
      expect(option.name.toLowerCase()).toBe(option.id)
    }
  })

  it('exposes the full axis value sets', () => {
    expect(MODE_OPTIONS.map(o => o.id)).toEqual(['light', 'dark', 'system'])
    expect(THEME_OPTIONS.map(o => o.id)).toEqual([...themeIds])
    expect(BRAND_OPTIONS.map(o => o.id)).toEqual([
      'auto',
      'blue',
      'orange',
      'green',
      'pink',
      'violet',
      'rose',
    ])
    expect(SURFACE_OPTIONS.map(o => o.id)).toEqual([
      'gray',
      'mauve',
      'slate',
      'sage',
      'olive',
      'sand',
    ])
    expect(TYPE_SCALE_OPTIONS.map(o => o.id)).toEqual(['compact', 'normal', 'comfortable', 'large'])
    expect(RADIUS_OPTIONS.map(o => o.id)).toEqual(['theme', 'none', 'subtle', 'default', 'round'])
    expect(FONT_OPTIONS.map(o => o.id)).toEqual(['theme', 'sans', 'serif', 'mono', 'pixel'])
    expect(OS_OPTIONS.map(o => o.id)).toEqual(['macos', 'windows'])
    expect(ICON_THEME_OPTIONS.map(o => o.id)).toEqual(['realistic', 'color', 'neutral', 'primary'])
  })
})
