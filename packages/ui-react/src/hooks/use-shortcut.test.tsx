import { platformCommands, platformConventions, resolveShortcut } from '@atom63/ui-foundation'
import { render, renderHook, screen } from '@testing-library/react'
import type * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Kbd, KbdGroup } from '../components/kbd'
import { UIProvider } from '../provider'
import { useShortcut } from './use-shortcut'

const press = (key: string, modifiers: Partial<KeyboardEventInit> = {}) =>
  new KeyboardEvent('keydown', { key, ...modifiers })

const onKeyboard = (platform: string) =>
  vi.spyOn(window.navigator, 'platform', 'get').mockReturnValue(platform)

const inOs =
  (os?: 'macos' | 'windows') =>
  ({ children }: { children: React.ReactNode }) => <UIProvider os={os}>{children}</UIProvider>

describe('resolveShortcut', () => {
  it.each([
    ['apple', 'macos', '⇧⌘Z'],
    ['apple', 'windows', 'Ctrl+Shift+Z'],
    ['pc', 'windows', 'Ctrl+Shift+Z'],
    // No Command key to press on a PC keyboard.
    ['pc', 'macos', 'Ctrl+Shift+Z'],
    ['apple', undefined, '⇧⌘Z'],
    ['pc', undefined, 'Ctrl+Shift+Z'],
  ] as const)('writes Shift+Mod+Z on a %s keyboard with os %s as %s', (keyboard, os, label) => {
    expect(resolveShortcut('Shift+Mod+Z', { keyboard, os })?.label).toBe(label)
  })

  it('answers exactly the keys it writes', () => {
    const mac = resolveShortcut('Mod+K', { keyboard: 'apple', os: 'macos' })
    expect(mac?.matches(press('k', { metaKey: true }))).toBe(true)
    expect(mac?.matches(press('k', { ctrlKey: true }))).toBe(false)
    expect(mac?.matches(press('K', { metaKey: true, shiftKey: true }))).toBe(false)

    const pc = resolveShortcut('Mod+K', { keyboard: 'pc', os: 'windows' })
    expect(pc?.matches(press('k', { ctrlKey: true }))).toBe(true)
    expect(pc?.matches(press('k', { metaKey: true }))).toBe(false)
  })

  it("answers Command too when Windows is chosen on Apple's keyboard, and still writes Ctrl", () => {
    const at = { keyboard: 'apple', os: 'windows' } as const
    const selectAll = resolveShortcut('Mod+A', at)
    expect(selectAll?.label).toBe('Ctrl+A')
    expect(selectAll?.matches(press('a', { ctrlKey: true }))).toBe(true)
    expect(selectAll?.matches(press('a', { metaKey: true }))).toBe(true)
    expect(selectAll?.matches(press('a', { ctrlKey: true, metaKey: true }))).toBe(false)
    expect(selectAll?.matches(press('A', { metaKey: true, shiftKey: true }))).toBe(false)
    expect(selectAll?.matches(press('a'))).toBe(false)
    expect(resolveShortcut('Ctrl+A', at)?.matches(press('a', { metaKey: true }))).toBe(false)
  })

  it('answers a letter Option or another script changed, and a typed symbol', () => {
    const at = { keyboard: 'apple', os: 'macos' } as const
    const option = resolveShortcut('Alt+Mod+C', at)
    expect(option?.matches(press('ç', { altKey: true, code: 'KeyC', metaKey: true }))).toBe(true)
    const copy = resolveShortcut('Mod+C', at)
    expect(copy?.matches(press('с', { code: 'KeyC', metaKey: true }))).toBe(true)
    // On AZERTY the A key sits where QWERTY has Q: the letter typed decides.
    const quit = resolveShortcut('Mod+Q', at)
    expect(quit?.matches(press('a', { code: 'KeyQ', metaKey: true }))).toBe(false)
    expect(resolveShortcut('?', at)?.matches(press('?', { shiftKey: true }))).toBe(true)
  })

  it('answers Option in Firefox on a Mac, and leaves AltGr on a PC to typing', () => {
    const altGraph = press('ArrowUp', { altKey: true, modifierAltGraph: true })
    const up = (keyboard: 'apple' | 'pc') => resolveShortcut('Alt+ArrowUp', { keyboard })
    expect(up('apple')?.matches(altGraph)).toBe(true)
    expect(up('pc')?.matches(altGraph)).toBe(false)
  })

  it('writes the plus key and a letter in either case', () => {
    const at = { keyboard: 'pc', os: 'windows' } as const
    expect(resolveShortcut('Mod++', at)?.keys.map(key => key.label)).toEqual(['Ctrl', '+'])
    expect(resolveShortcut('Mod++', at)?.matches(press('+', { ctrlKey: true }))).toBe(true)
    // Zooming in is pressed without Shift, where the same key types equals.
    const equals = press('=', { code: 'Equal', ctrlKey: true })
    expect(resolveShortcut('Mod++', at)?.matches(equals)).toBe(true)
    expect(resolveShortcut('Mod+-', at)?.matches(equals)).toBe(false)
    expect(resolveShortcut('Mod+k', at)?.label).toBe('Ctrl+K')
  })

  it('gives each system its own keys for a shared command', () => {
    const on = (command: keyof typeof platformCommands, os: 'macos' | 'windows') =>
      resolveShortcut(platformCommands[command], {
        keyboard: os === 'macos' ? 'apple' : 'pc',
        os,
      })
    expect(on('rename', 'macos')?.label).toBe('↩')
    expect(on('rename', 'windows')?.label).toBe('F2')
    expect(on('parentFolder', 'macos')?.label).toBe('⌘↑')
    expect(on('parentFolder', 'windows')?.label).toBe('Alt+Up')
    expect(on('minimizeWindow', 'windows')).toBeNull()
  })

  it('knows which shortcuts the browser keeps', () => {
    const reserved = (keys: string, keyboard: 'apple' | 'pc', os: 'macos' | 'windows') =>
      resolveShortcut(keys, { keyboard, os })?.reserved
    expect(reserved('Mod+W', 'apple', 'macos')).toBe(true)
    expect(reserved('Mod+W', 'pc', 'macos')).toBe(true)
    expect(reserved('Alt+F4', 'pc', 'windows')).toBe(true)
    expect(reserved('Mod+Shift+N', 'pc', 'windows')).toBe(true)
    expect(reserved('Ctrl+PageDown', 'pc', 'windows')).toBe(true)
    expect(reserved('Alt+Mod+ArrowRight', 'apple', 'macos')).toBe(true)
    expect(reserved('Mod+C', 'pc', 'windows')).toBe(false)
  })

  it('reads every shared command on every system and keyboard', () => {
    for (const keys of Object.values(platformCommands))
      for (const os of Object.keys(platformConventions) as ('macos' | 'windows')[])
        for (const keyboard of ['apple', 'pc'] as const)
          if (keys[os] !== null) expect(resolveShortcut(keys, { keyboard, os })?.label).toBeTruthy()
  })

  it('refuses a modifier it does not know', () => {
    expect(() => resolveShortcut('Cmd+K', { keyboard: 'apple' })).toThrow('not a shortcut')
  })
})

describe('useShortcut', () => {
  afterEach(() => vi.restoreAllMocks())

  it('follows the chosen system, and the keyboard when none is chosen', () => {
    onKeyboard('MacIntel')
    const label = (os?: 'macos' | 'windows') =>
      renderHook(() => useShortcut('Mod+K'), { wrapper: inOs(os) }).result.current?.label
    expect(label()).toBe('⌘K')
    expect(label('macos')).toBe('⌘K')
    expect(label('windows')).toBe('Ctrl+K')
  })
})

describe('KbdGroup keys', () => {
  afterEach(() => vi.restoreAllMocks())

  it('draws a cap for each key and reads glyphs in words', () => {
    onKeyboard('MacIntel')
    render(<KbdGroup data-testid="group" keys="Mod+K" />, { wrapper: inOs('macos') })
    const caps = screen.getByTestId('group').querySelectorAll('kbd')
    expect(
      [...caps].map(cap => cap.querySelector('.sr-only')?.textContent ?? cap.textContent)
    ).toEqual(['Command', 'K'])
  })

  it('draws nothing for a shortcut the browser keeps', () => {
    onKeyboard('MacIntel')
    render(<KbdGroup data-testid="group" keys={platformCommands.closeWindow} />, {
      wrapper: inOs('macos'),
    })
    expect(screen.queryByTestId('group')).toBeNull()
  })

  it('leaves written caps alone', () => {
    render(
      <KbdGroup data-testid="group">
        <Kbd>⌘</Kbd>
      </KbdGroup>,
      { wrapper: inOs('windows') }
    )
    expect(screen.getByTestId('group')).toHaveTextContent('⌘')
  })
})
