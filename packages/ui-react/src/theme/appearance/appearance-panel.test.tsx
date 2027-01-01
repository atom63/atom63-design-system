import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { AppearancePanel } from './appearance-panel'
import type { PersonalizationController, PersonalizationState } from '../core/types'

const STATE: PersonalizationState = {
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
  wallpaper: null,
}

function makeController(
  overrides: Partial<PersonalizationController> = {}
): PersonalizationController {
  return {
    state: STATE,
    setMode: vi.fn(),
    setTheme: vi.fn(),
    setBrand: vi.fn(),
    setSurface: vi.fn(),
    setSurfaceTint: vi.fn(),
    setTypeScale: vi.fn(),
    setRadius: vi.fn(),
    setPanel: vi.fn(),
    setFont: vi.fn(),
    setOs: vi.fn(),
    setIconTheme: vi.fn(),
    setWallpaper: vi.fn(),
    update: vi.fn(),
    reset: vi.fn(),
    ...overrides,
  }
}

describe('AppearancePanel', () => {
  it('renders a section per default axis with its title', () => {
    render(<AppearancePanel controller={makeController()} />)
    // Visual-card axes render the title twice (visible section span + the
    // control's sr-only <legend>), so assert "at least one".
    for (const title of ['Mode', 'Theme', 'Primary', 'Surface', 'Type scale', 'Radius', 'Font']) {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0)
    }
  })

  it('drives the controller setter for an axis', () => {
    const setTheme = vi.fn()
    render(<AppearancePanel controller={makeController({ setTheme })} />)
    fireEvent.click(screen.getByRole('button', { name: 'Aqua' }))
    expect(setTheme).toHaveBeenCalledWith('aqua')
  })

  it('offers the Auto primary unless autoBrand is off', () => {
    const { rerender } = render(<AppearancePanel controller={makeController()} />)
    // The Primary slider steps through every option, so its range counts them.
    const primary = () => screen.getByRole('slider', { name: 'Primary' })
    expect(primary().getAttribute('max')).toBe('6')
    rerender(<AppearancePanel autoBrand={false} controller={makeController()} />)
    expect(primary().getAttribute('max')).toBe('5')
  })

  it('honors the sections allowlist', () => {
    render(<AppearancePanel controller={makeController()} sections={['mode', 'theme']} />)
    expect(screen.getAllByText('Mode').length).toBeGreaterThan(0)
    expect(screen.queryByText('Radius')).toBeNull()
  })

  it('names every choice control after its section', () => {
    render(
      <AppearancePanel
        controller={makeController()}
        sections={['brand', 'surface', 'os', 'iconTheme']}
      />
    )
    expect(screen.getByRole('slider', { name: 'Primary' })).toBeTruthy()
    for (const name of ['Surface', 'System', 'Icons']) {
      expect(screen.getByRole('radiogroup', { name })).toBeTruthy()
    }
  })

  it('shows each theme as a named preview card', () => {
    render(<AppearancePanel controller={makeController()} sections={['theme']} />)
    const group = screen.getByRole('group', { name: 'Theme' })
    for (const name of ['Match system', 'Modern', 'Aqua', 'Retro', 'Terminal']) {
      expect(within(group).getByRole('button', { name })).toBeTruthy()
    }
  })

  const themeCards = () =>
    within(screen.getByRole('group', { name: 'Theme' }))
      .getAllByRole('button')
      .map(card => [card.textContent?.replace('Aa', ''), card.getAttribute('aria-pressed')])

  it("offers Match system in place of the systems' own looks", () => {
    const setTheme = vi.fn()
    for (const os of ['macos', 'windows'] as const) {
      const state = { ...STATE, os, theme: 'system' as const }
      const view = render(
        <AppearancePanel controller={makeController({ setTheme, state })} sections={['theme']} />
      )
      expect(themeCards()).toEqual([
        ['Match system', 'true'],
        ['Modern', 'false'],
        ['Aqua', 'false'],
        ['Retro', 'false'],
        ['Terminal', 'false'],
      ])
      // Its card is drawn in that system's look.
      const match = screen.getByRole('button', { name: 'Match system' })
      expect(match.querySelector('[data-a63-theme]')?.getAttribute('data-a63-theme')).toBe(os)
      fireEvent.click(match)
      expect(setTheme).toHaveBeenLastCalledWith('system')
      view.unmount()
    }
  })

  it("keeps the card of the other system's look for a person who saved it", () => {
    const cards = (os: 'macos' | 'windows') => {
      const state = { ...STATE, os, theme: 'windows' as const }
      const view = render(
        <AppearancePanel controller={makeController({ state })} sections={['theme']} />
      )
      const pressed = themeCards().filter(([, on]) => on === 'true')
      view.unmount()
      return pressed
    }
    expect(cards('macos')).toEqual([['Windows', 'true']])
    expect(cards('windows')).toEqual([['Match system', 'true']])
  })

  it('marks the system the choice stands for, before the theme that follows it', () => {
    const state = { ...STATE, os: 'auto' as const }
    render(<AppearancePanel controller={makeController({ state })} sections={['theme', 'os']} />)
    expect(screen.getByRole('radio', { name: 'macOS' }).getAttribute('aria-checked')).toBe('true')
    const system = screen.getByRole('radiogroup', { name: 'System' })
    const theme = screen.getByRole('group', { name: 'Theme' })
    expect(system.compareDocumentPosition(theme)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('reads out the type scale, whose cards show only a preview', () => {
    render(<AppearancePanel controller={makeController()} sections={['typeScale']} />)
    const value = document.querySelector('[data-slot="appearance-section-value"]')
    expect(value?.textContent).toBe('Normal')
    expect(screen.getByRole('button', { name: 'Comfortable' })).toBeTruthy()
  })
})
