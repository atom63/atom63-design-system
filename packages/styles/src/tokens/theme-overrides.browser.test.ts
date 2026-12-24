import { afterEach, describe, expect, it } from 'vitest'
import { cssVar, root } from '../test/apply-styles'

afterEach(() => {
  document.documentElement.removeAttribute('data-a63-theme')
  document.documentElement.removeAttribute('data-a63-mode')
  document.documentElement.removeAttribute('data-a63-brand')
  document.documentElement.classList.remove('dark', 'light')
})

describe('weather widget contract', () => {
  it('defaults to the live semantic condition material', () => {
    const probe = document.createElement('div')
    probe.dataset.widgetKind = 'weather'
    probe.dataset.weatherTone = 'clear-night'
    document.body.appendChild(probe)

    expect(getComputedStyle(probe).getPropertyValue('--a63-widget-background-image')).toContain(
      'linear-gradient'
    )
    probe.remove()
  })

  it('adjusts the same live condition for light and dark modes', () => {
    const shell = document.createElement('div')
    const probe = document.createElement('div')
    probe.dataset.widgetKind = 'weather'
    probe.dataset.weatherTone = 'clear-night'
    shell.appendChild(probe)
    document.body.appendChild(shell)

    shell.className = 'light'
    const light = getComputedStyle(probe).getPropertyValue(
      '--a63-weather-condition-background-image'
    )
    shell.className = 'dark'
    const dark = getComputedStyle(probe).getPropertyValue(
      '--a63-weather-condition-background-image'
    )

    expect(light).not.toBe(dark)
    shell.remove()
  })

  it('gives each expressive theme an authored weather material', () => {
    const values = new Set<string>()

    for (const theme of ['aqua', 'retro', 'terminal']) {
      root().setAttribute('data-a63-theme', theme)
      root().setAttribute('data-a63-mode', 'dark')
      root().classList.add('dark')
      values.add(cssVar('--a63-weather-background-image'))
    }

    expect(values.size).toBe(3)
    expect(values).not.toContain('')
  })
})

describe('theme archetype overrides win over the base contract', () => {
  it('a theme sets --a63-control-shadow (not clobbered to none by contracts)', () => {
    root().setAttribute('data-a63-theme', 'aqua')
    const shadow = cssVar('--a63-control-shadow')
    expect(shadow).not.toBe('none')
    expect(shadow).not.toBe('')
  })

  it('terminal overrides --a63-control-shadow distinctly from aqua', () => {
    root().setAttribute('data-a63-theme', 'aqua')
    const aqua = cssVar('--a63-control-shadow')
    root().setAttribute('data-a63-theme', 'terminal')
    const terminal = cssVar('--a63-control-shadow')
    expect(terminal).not.toBe(aqua)
  })
})

describe('theme-private material under data-a63-theme', () => {
  it('exposes the shared blur ladder on the foundation path', () => {
    expect(cssVar('--blur-lg')).toBe('16px')
    expect(cssVar('--blur-xl')).toBe('24px')
  })

  it('aqua backdrops use shared frost blur and skin-only gel blur', () => {
    root().setAttribute('data-a63-theme', 'aqua')
    expect(cssVar('--a63-surface-backdrop')).toContain('16px')
    expect(cssVar('--a63-overlay-backdrop')).toContain('20px')
    expect(cssVar('--a63-widget-rim-backdrop')).toContain('20px')
    expect(cssVar('--a63-surface-backdrop')).toContain('saturate(1.4)')
    expect(cssVar('--a63-overlay-backdrop')).toContain('saturate(1.6)')
  })

  it('modern draws flat controls and fields, with one light hairline for an edge', () => {
    root().setAttribute('data-a63-theme', 'modern')
    for (const shadow of [
      '--a63-control-shadow',
      '--a63-control-shadow-active',
      '--a63-field-shadow',
    ]) {
      expect(cssVar(shadow)).toBe('0 0 #0000')
    }
    expect(cssVar('--a63-field-border')).toBe(cssVar('--a63-border-control'))
    expect(cssVar('--a63-segment-selected-shadow')).not.toContain('inset')
  })

  it('aqua sets gel control shadows and a wide focus ring', () => {
    root().setAttribute('data-a63-theme', 'aqua')
    expect(cssVar('--a63-control-focus-ring-width')).toBe('4px')
    expect(cssVar('--a63-control-shadow')).toContain('inset')
    expect(cssVar('--a63-field-shadow')).toContain('inset')
    expect(cssVar('--a63-overlay-shadow')).toContain('18px')
    expect(cssVar('--a63-segment-selected-shadow')).toContain('inset')
  })

  it('aqua presses the selected segment into its bar in both modes, on a cell of the mode’s own grey', () => {
    root().setAttribute('data-a63-theme', 'aqua')
    const lightFill = cssVar('--a63-segment-selected-background')
    expect(cssVar('--a63-segment-selected-shadow')).toContain('inset')
    root().setAttribute('data-a63-mode', 'dark')
    root().classList.add('dark')
    expect(cssVar('--a63-segment-selected-shadow')).toContain('inset')
    expect(cssVar('--a63-segment-selected-background')).not.toBe(lightFill)
  })

  it('retro sets chunky bevel chrome', () => {
    root().setAttribute('data-a63-theme', 'retro')
    expect(cssVar('--a63-control-border-width')).toBe('2px')
    expect(cssVar('--a63-control-focus-ring-width')).toBe('2px')
    expect(cssVar('--a63-control-shadow')).toContain('inset')
    expect(cssVar('--a63-widget-shadow')).toContain('3px')
    expect(cssVar('--a63-surface-border-style')).toBe('outset')
  })

  // An inset shadow is drawn inside the border, so a border in the fill colour leaves a ring
  // of fill around the bevel: crescents floating inside a round button.
  it('retro draws the filled button bevel at its edge, with no border outside it', () => {
    root().setAttribute('data-a63-theme', 'retro')
    expect(cssVar('--a63-action-control-border-width')).toBe('0px')
  })

  it('retro draws no bevel inside a control that has its own border', () => {
    root().setAttribute('data-a63-theme', 'retro')
    expect(cssVar('--a63-control-shadow-flat')).toContain('2px 2px')
    expect(cssVar('--a63-control-shadow-flat')).not.toContain('inset')
  })

  it('retro gives the settings panel controls one edge', () => {
    root().setAttribute('data-a63-theme', 'retro')
    expect(cssVar('--a63-control-shadow-tile')).not.toContain('inset')
    expect(cssVar('--a63-segment-track-shadow')).not.toContain('inset')
    expect(cssVar('--a63-action-sample-border-width')).toBe('0px')
  })

  it('terminal CRT glows track brand on the theme scope', () => {
    root().setAttribute('data-a63-theme', 'terminal')
    root().setAttribute('data-a63-brand', 'blue')
    const b1Control = cssVar('--a63-control-shadow')
    expect(b1Control).toContain('inset')
    expect(cssVar('--a63-field-shadow')).toContain('inset')
    expect(cssVar('--a63-widget-shadow')).toContain('20px')

    root().setAttribute('data-a63-brand', 'green')
    const b3Control = cssVar('--a63-control-shadow')
    expect(b3Control).not.toBe(b1Control)
  })
})

describe("a consumer's unlayered override wins over the token layers", () => {
  const override = (css: string): HTMLStyleElement => {
    // First in <head>: before Atom63's own stylesheet, so source order alone
    // would let Atom63 win. The cascade layers have to make the override win.
    const style = document.createElement('style')
    style.textContent = css
    document.head.prepend(style)
    return style
  }

  it('on :root, in light and dark mode', () => {
    const style = override(':root { --a63-action-primary: rgb(1, 2, 3); }')
    for (const mode of ['light', 'dark']) {
      root().setAttribute('data-a63-mode', mode)
      root().classList.add(mode)
      expect(cssVar('--a63-action-primary')).toBe('rgb(1, 2, 3)')
      root().classList.remove(mode)
    }
    style.remove()
  })

  it('under every built-in theme', () => {
    const style = override(':root { --a63-surface-page: rgb(4, 5, 6); }')
    for (const theme of ['modern', 'aqua', 'retro', 'terminal']) {
      for (const mode of ['light', 'dark']) {
        root().setAttribute('data-a63-theme', theme)
        root().setAttribute('data-a63-mode', mode)
        root().classList.add(mode)
        expect(cssVar('--a63-surface-page'), `${theme} ${mode}`).toBe('rgb(4, 5, 6)')
        root().classList.remove(mode)
      }
    }
    style.remove()
  })

  it('for a product theme on its own data-a63-theme value', () => {
    const style = override("[data-a63-theme='acme'] { --a63-surface-panel: rgb(7, 8, 9); }")
    root().setAttribute('data-a63-theme', 'acme')
    expect(cssVar('--a63-surface-panel')).toBe('rgb(7, 8, 9)')
    style.remove()
  })
})
