import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Mock the canvas extraction (jsdom has no real canvas/Image decoding).
vi.mock('../core/auto-primary', async () => {
  const actual =
    await vi.importActual<typeof import('../core/auto-primary')>('../core/auto-primary')
  return {
    ...actual,
    extractDominantColor: vi.fn(async () => ({ hue: 200, saturation: 0.8 })),
  }
})

import { createPersonalizationController } from './create-personalization-controller'
import type { PersonalizationState } from '../core/types'

const DEFAULT_STATE: PersonalizationState = {
  mode: 'dark',
  theme: 'modern',
  brand: 'blue',
  surface: 'gray',
  surfaceTint: 0,
  typeScale: 'normal',
  radius: 'theme',
  font: 'sans',
  os: 'macos',
  iconTheme: 'realistic',
  wallpaper: 'horizon',
}

const STORAGE_KEY = 'test-personalization'

// Node 25 exposes an experimental global `localStorage` that can fail to
// initialize (the `--localstorage-file` path warning) and then shadows jsdom's
// Storage with a stub whose methods are undefined. Install a deterministic
// in-memory Storage when the resident one is unusable.
function ensureLocalStorage() {
  if (typeof window.localStorage?.clear === 'function') {
    return
  }
  const store = new Map<string, string>()
  const stub: Storage = {
    get length() {
      return store.size
    },
    clear: () => store.clear(),
    getItem: (key: string) => (store.has(key) ? (store.get(key) as string) : null),
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key)
    },
    setItem: (key: string, value: string) => {
      store.set(key, String(value))
    },
  }
  Object.defineProperty(window, 'localStorage', { configurable: true, value: stub })
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: stub })
}

function resetRoot() {
  const el = document.documentElement
  el.removeAttribute('style')
  el.className = ''
  for (const a of Array.from(el.attributes)) {
    if (a.name.startsWith('data-a63-')) {
      el.removeAttribute(a.name)
    }
  }
}

describe('createPersonalizationController', () => {
  beforeEach(() => {
    ensureLocalStorage()
    localStorage.clear()
    resetRoot()
  })
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('applies state to the root on mount and persists it', async () => {
    const { PersonalizationProvider } = createPersonalizationController({
      storageKey: STORAGE_KEY,
      defaultState: DEFAULT_STATE,
    })
    render(<PersonalizationProvider>hi</PersonalizationProvider>)
    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-a63-brand')).toBe('blue')
    })
    expect(document.documentElement.getAttribute('data-a63-mode')).toBe('dark')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}').brand).toBe('blue')
  })

  it('loads a state stored with the old ids as the color names', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...DEFAULT_STATE, brand: 'b2', surface: 'n3' })
    )
    const { PersonalizationProvider } = createPersonalizationController({
      storageKey: STORAGE_KEY,
      defaultState: DEFAULT_STATE,
    })
    render(<PersonalizationProvider>hi</PersonalizationProvider>)
    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-a63-brand')).toBe('orange')
    })
    expect(document.documentElement.getAttribute('data-a63-surface')).toBe('slate')
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect([stored.brand, stored.surface]).toEqual(['orange', 'slate'])
  })

  it.each([
    [
      'follows the theme with a default radius stored before the axis had a theme value',
      {},
      'theme',
    ],
    ['keeps a default radius the user chose since', { version: 1 }, 'default'],
    ['keeps any other stored radius', { radius: 'round' }, 'round'],
  ])('%s', async (_, saved, expected) => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...DEFAULT_STATE, radius: 'default', ...saved })
    )
    const { PersonalizationProvider } = createPersonalizationController({
      storageKey: STORAGE_KEY,
      defaultState: DEFAULT_STATE,
    })
    const view = render(<PersonalizationProvider>hi</PersonalizationProvider>)
    const radius = () => document.documentElement.getAttribute('data-a63-radius')
    await waitFor(() => expect(radius()).toBe(expected))
    // The state it wrote back reads the same on the next visit.
    view.unmount()
    render(<PersonalizationProvider>hi</PersonalizationProvider>)
    await waitFor(() => expect(radius()).toBe(expected))
  })

  it('follows the theme for a new visitor once an app moves its default from default to theme', async () => {
    const visit = (radius: PersonalizationState['radius']) => {
      const { PersonalizationProvider } = createPersonalizationController({
        storageKey: STORAGE_KEY,
        defaultState: { ...DEFAULT_STATE, radius },
      })
      return render(<PersonalizationProvider>hi</PersonalizationProvider>)
    }
    const radius = () => document.documentElement.getAttribute('data-a63-radius')
    const before = visit('default')
    await waitFor(() => expect(radius()).toBe('default'))
    before.unmount()
    visit('theme')
    await waitFor(() => expect(radius()).toBe('theme'))
  })

  it.each([
    ['follows the computer with a macOS stored as the old default', { os: 'macos' }, 'windows'],
    ['keeps a macOS the person picked since', { os: 'macos', osVersion: 1 }, 'macos'],
    ['keeps a stored Windows', { os: 'windows' }, 'windows'],
  ])('%s', async (_, saved, expected) => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Windows NT 10.0)')
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...DEFAULT_STATE, ...saved }))
    const { PersonalizationProvider } = createPersonalizationController({
      storageKey: STORAGE_KEY,
      defaultState: { ...DEFAULT_STATE, os: 'auto' },
    })
    const view = render(<PersonalizationProvider>hi</PersonalizationProvider>)
    const os = () => document.documentElement.getAttribute('data-a63-os')
    await waitFor(() => expect(os()).toBe(expected))
    view.unmount()
    render(<PersonalizationProvider>hi</PersonalizationProvider>)
    await waitFor(() => expect(os()).toBe(expected))
    vi.restoreAllMocks()
  })

  it('keeps a saved Mac look on a Windows PC when the app starts to follow the computer later', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Windows NT 10.0)')
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...DEFAULT_STATE, os: 'macos', theme: 'macos' })
    )
    const theme = () => document.documentElement.getAttribute('data-a63-theme')
    for (const os of ['macos', 'auto', 'auto'] as const) {
      const { PersonalizationProvider } = createPersonalizationController({
        storageKey: STORAGE_KEY,
        defaultState: { ...DEFAULT_STATE, os },
      })
      const view = render(<PersonalizationProvider>hi</PersonalizationProvider>)
      await waitFor(() => expect(theme()).toBe('macos'))
      view.unmount()
      resetRoot()
    }
    vi.restoreAllMocks()
  })

  it('moves a default look with its system, with nothing stored', async () => {
    const { PersonalizationProvider, usePersonalization } = createPersonalizationController({
      storageKey: STORAGE_KEY,
      defaultState: { ...DEFAULT_STATE, os: 'macos', theme: 'macos' },
    })
    function Probe() {
      const { setOs } = usePersonalization()
      return (
        <button onClick={() => setOs('windows')} type="button">
          Windows
        </button>
      )
    }
    render(
      <PersonalizationProvider>
        <Probe />
      </PersonalizationProvider>
    )
    const theme = () => document.documentElement.getAttribute('data-a63-theme')
    await waitFor(() => expect(theme()).toBe('macos'))
    fireEvent.click(screen.getByRole('button', { name: 'Windows' }))
    await waitFor(() => expect(theme()).toBe('windows'))
  })

  it("moves the look with the system for a person who saved that system's look by name", async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...DEFAULT_STATE, os: 'macos', theme: 'macos' })
    )
    const { PersonalizationProvider, usePersonalization } = createPersonalizationController({
      storageKey: STORAGE_KEY,
      defaultState: DEFAULT_STATE,
    })
    function Probe() {
      const { setOs, setTheme } = usePersonalization()
      return (
        <>
          <button onClick={() => setOs('macos')} type="button">
            macOS
          </button>
          <button onClick={() => setOs('windows')} type="button">
            Windows
          </button>
          <button onClick={() => setTheme('terminal')} type="button">
            Terminal
          </button>
        </>
      )
    }
    render(
      <PersonalizationProvider>
        <Probe />
      </PersonalizationProvider>
    )
    const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
    const theme = () => document.documentElement.getAttribute('data-a63-theme')
    await waitFor(() => expect(theme()).toBe('macos'))
    press('Windows')
    await waitFor(() => expect(theme()).toBe('windows'))
    press('Terminal')
    press('macOS')
    await waitFor(() => expect(theme()).toBe('terminal'))
  })

  it('setters update state, attributes, and storage', async () => {
    let controller: ReturnType<typeof usePersonalization> | undefined
    const { PersonalizationProvider, usePersonalization } = createPersonalizationController({
      storageKey: STORAGE_KEY,
      defaultState: DEFAULT_STATE,
    })
    function Probe() {
      controller = usePersonalization()
      return null
    }
    render(
      <PersonalizationProvider>
        <Probe />
      </PersonalizationProvider>
    )
    await act(async () => {
      controller?.setTheme('aqua')
    })
    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-a63-theme')).toBe('aqua')
    })
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}').theme).toBe('aqua')
  })

  it('derives the --color-auto ramp when brand is auto, using the injected wallpaper src', async () => {
    const resolveWallpaperSrc = vi.fn(() => '/wallpaper/horizon-dark.webp')
    const { PersonalizationProvider } = createPersonalizationController({
      storageKey: STORAGE_KEY,
      defaultState: { ...DEFAULT_STATE, brand: 'auto' },
      resolveWallpaperSrc,
    })
    render(<PersonalizationProvider>hi</PersonalizationProvider>)
    await waitFor(() => {
      expect(document.documentElement.style.getPropertyValue('--color-auto-500')).not.toBe('')
    })
    expect(resolveWallpaperSrc).toHaveBeenCalled()
  })

  it('clears the --color-auto ramp when brand is not auto', async () => {
    const { PersonalizationProvider } = createPersonalizationController({
      storageKey: STORAGE_KEY,
      defaultState: { ...DEFAULT_STATE, brand: 'green' },
    })
    document.documentElement.style.setProperty('--color-auto-500', 'rgb(1,2,3)')
    render(<PersonalizationProvider>hi</PersonalizationProvider>)
    await waitFor(() => {
      expect(document.documentElement.style.getPropertyValue('--color-auto-500')).toBe('')
    })
  })
})
