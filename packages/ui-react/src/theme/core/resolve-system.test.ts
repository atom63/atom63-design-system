import { osSystems } from '@atom63/ui-foundation'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { applyPersonalization } from './apply-personalization'
import { THEME_CHOICES, THEME_OPTIONS } from './options'
import { isSystemLook, resolveOs, resolveTheme, themeChoice } from './resolve-system'
import type { OsSystem, PersonalizationState } from './types'

const AGENTS = {
  windows: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 20_0 like Mac OS X) AppleWebKit/605.1.15',
  android: 'Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36',
}

const on = (agent: keyof typeof AGENTS) =>
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(AGENTS[agent])

const STATE: PersonalizationState = {
  mode: 'light',
  theme: 'system',
  brand: 'blue',
  surface: 'gray',
  surfaceTint: 0,
  typeScale: 'normal',
  radius: 'theme',
  font: 'theme',
  os: 'auto',
  iconTheme: 'realistic',
  wallpaper: null,
}

describe('system and theme', () => {
  afterEach(() => vi.restoreAllMocks())

  it.each([
    ['windows', 'windows'],
    ['mac', 'macos'],
    ['iphone', 'macos'],
    ['android', 'macos'],
  ] as const)('follows the computer of a visitor on %s', (agent, os) => {
    on(agent)
    applyPersonalization(STATE)
    expect(document.documentElement.getAttribute('data-a63-os')).toBe(os)
    expect(document.documentElement.getAttribute('data-a63-theme')).toBe(os)
  })

  it('keeps a picked system on any computer', () => {
    on('windows')
    expect(resolveOs('macos')).toBe('macos')
    expect(resolveTheme({ os: 'macos', theme: 'system' })).toBe('macos')
  })

  it('knows the look of every system', () => {
    const looks = THEME_OPTIONS.map(({ id }) => id).filter(isSystemLook)
    expect(new Set(looks)).toEqual(new Set(osSystems))
  })

  it('pairs every theme with either system', () => {
    const systems: OsSystem[] = ['macos', 'windows']
    for (const os of systems) {
      for (const { id } of THEME_CHOICES) {
        expect(resolveTheme({ os, theme: id })).toBe(id === 'system' ? os : id)
        expect(themeChoice({ os, theme: id })).toBe(id)
      }
    }
  })

  it("reads a saved look as Match system only where it is the system's own", () => {
    expect(themeChoice({ os: 'windows', theme: 'windows' })).toBe('system')
    expect(themeChoice({ os: 'macos', theme: 'windows' })).toBe('windows')
  })
})
