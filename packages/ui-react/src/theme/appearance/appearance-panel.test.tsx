import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { AppearancePanel } from './appearance-panel'
import type { PersonalizationController, PersonalizationState } from '../core/types'

const STATE: PersonalizationState = {
  mode: 'dark',
  theme: 'modern',
  brand: 'b1',
  surface: 'n1',
  surfaceTint: 0,
  typeScale: 'normal',
  radius: 'default',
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
    const primary = () => screen.getByRole('radiogroup', { name: 'Primary' })
    expect(within(primary()).getByRole('radio', { name: 'Auto' })).toBeInTheDocument()
    rerender(<AppearancePanel autoBrand={false} controller={makeController()} />)
    expect(within(primary()).queryByRole('radio', { name: 'Auto' })).not.toBeInTheDocument()
    expect(within(primary()).getAllByRole('radio')).toHaveLength(6)
  })

  it('honors the sections allowlist', () => {
    render(<AppearancePanel controller={makeController()} sections={['mode', 'theme']} />)
    expect(screen.getAllByText('Mode').length).toBeGreaterThan(0)
    expect(screen.queryByText('Radius')).toBeNull()
  })

  it('names every segmented choice group after its section', () => {
    render(
      <AppearancePanel
        controller={makeController()}
        sections={['brand', 'surface', 'os', 'iconTheme']}
      />
    )
    for (const name of ['Primary', 'Surface', 'System', 'Icons']) {
      expect(screen.getByRole('radiogroup', { name })).toBeTruthy()
    }
  })

  it('shows each theme as a named preview card', () => {
    render(<AppearancePanel controller={makeController()} sections={['theme']} />)
    const group = screen.getByRole('group', { name: 'Theme' })
    for (const name of ['Modern', 'Aqua', 'Retro', 'Terminal']) {
      expect(within(group).getByRole('button', { name })).toBeTruthy()
    }
  })

  it('reads out the type scale, whose cards show only a preview', () => {
    render(<AppearancePanel controller={makeController()} sections={['typeScale']} />)
    const value = document.querySelector('[data-slot="appearance-section-value"]')
    expect(value?.textContent).toBe('Normal')
    expect(screen.getByRole('button', { name: 'Comfortable' })).toBeTruthy()
  })

  it('turns the radius cards off under a square theme', () => {
    const { rerender } = render(
      <AppearancePanel controller={makeController()} sections={['radius']} />
    )
    expect(screen.getByRole('button', { name: 'Round' }).matches(':disabled')).toBe(false)
    const retro = makeController({ state: { ...STATE, theme: 'retro', radius: 'round' } })
    rerender(<AppearancePanel controller={retro} sections={['radius']} />)
    const value = document.querySelector('[data-slot="appearance-section-value"]')
    expect(value?.textContent).toBe('Square in Retro')
    expect(screen.getByRole('button', { name: 'Round' }).matches(':disabled')).toBe(true)
    expect(screen.getByRole('button', { name: 'None' }).getAttribute('aria-pressed')).toBe('true')
  })
})
