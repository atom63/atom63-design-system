import { afterEach, describe, expect, it } from 'vitest'
import { cdp } from 'vitest/browser'
import { cssVar, root } from '../test/apply-styles'

afterEach(() => {
  document.documentElement.removeAttribute('data-a63-theme')
  document.documentElement.removeAttribute('data-a63-mode')
  document.documentElement.removeAttribute('data-a63-brand')
  document.documentElement.removeAttribute('data-a63-radius')
  document.documentElement.classList.remove('dark', 'light')
})

/** WCAG contrast of two tokens as painted, the first over the second. */
function contrastOf(top: string, under: string): number {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('2d canvas unavailable')
  const probe = document.createElement('i')
  document.body.append(probe)
  const luminance = (token: string) => {
    probe.style.color = `var(${token})`
    ctx.fillStyle = getComputedStyle(probe).color
    ctx.fillRect(0, 0, 1, 1)
    const [r = 0, g = 0, b = 0] = [...ctx.getImageData(0, 0, 1, 1).data].map(c => {
      const s = c / 255
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const ground = luminance(under)
  const mark = luminance(top)
  probe.remove()
  return (Math.max(ground, mark) + 0.05) / (Math.min(ground, mark) + 0.05)
}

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

  // Measured on Windows 95 and 98 screenshots: an edge is two one-pixel lines, light on the top and
  // left, shade on the bottom and right; a field and a held button swap them; nothing is lifted by a
  // blurred shadow.
  it('retro draws every edge as one-pixel lines, raised to press and sunken to fill in', () => {
    root().setAttribute('data-a63-theme', 'retro')
    for (const mode of ['light', 'dark']) {
      root().setAttribute('data-a63-mode', mode)
      const raised = cssVar('--a63-action-secondary-shadow')
      const sunken = cssVar('--a63-field-shadow')
      for (const shadow of [raised, sunken]) {
        expect(shadow, mode).toMatch(/^inset 1px 1px 0 /)
        expect(shadow, mode).toContain('inset -1px -1px 0 ')
      }
      expect(raised, mode).not.toBe(sunken)
      expect(cssVar('--a63-control-shadow-active'), mode).toBe(sunken)
      expect(cssVar('--a63-segment-selected-shadow'), mode).toBe(sunken)
    }
  })

  // An inset shadow is drawn inside the border, so a border would leave a ring of fill around the
  // bevel: crescents floating inside a round button, and a second edge around a field.
  it('retro gives a control one edge: the bevel, with no border outside it', () => {
    root().setAttribute('data-a63-theme', 'retro')
    for (const width of [
      '--a63-action-control-border-width',
      '--a63-action-sample-border-width',
      '--a63-control-outline-border-width',
      '--a63-field-border-width',
      '--a63-choice-border-width',
      '--a63-segment-border-width',
      '--a63-switch-border-width',
      '--a63-surface-border-width',
      '--a63-overlay-border-width',
    ])
      expect(cssVar(width), width).toBe('0px')
  })

  it('retro shows a held control by its edge: the sunken line is 3:1 on the face', () => {
    root().setAttribute('data-a63-theme', 'retro')
    root().setAttribute('data-a63-mode', 'light')
    expect(contrastOf('--retro-bevel-dark', '--a63-surface-panel')).toBeGreaterThanOrEqual(3)
    // On charcoal the light line carries it.
    root().setAttribute('data-a63-mode', 'dark')
    expect(contrastOf('--retro-bevel-light', '--a63-surface-panel')).toBeGreaterThanOrEqual(3)
  })

  it('retro and terminal have no round control: pills and knobs follow the radius axis', () => {
    const probe = document.createElement('div')
    document.body.append(probe)
    const radiusOf = (token: string) => {
      probe.style.borderRadius = `var(${token})`
      return getComputedStyle(probe).borderRadius
    }
    for (const theme of ['retro', 'terminal']) {
      root().setAttribute('data-a63-theme', theme)
      for (const scale of ['none', 'round']) {
        root().setAttribute('data-a63-radius', scale)
        const control = radiusOf('--a63-control-radius')
        if (scale === 'none') expect(control).toBe('0px')
        for (const token of [
          '--a63-action-control-round-radius',
          '--a63-segment-pill-radius',
          '--a63-track-rail-radius',
          '--a63-track-knob-radius',
        ])
          expect(radiusOf(token), `${theme} ${scale} ${token}`).toBe(control)
      }
    }
    probe.remove()
  })

  it('retro and terminal get a border back where forced colors drop the shadow that drew the edge', async () => {
    const session = cdp() as { send: (method: string, params: object) => Promise<unknown> }
    const width = (token: string) => getComputedStyle(root()).getPropertyValue(token).trim()
    await session.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'forced-colors', value: 'active' }],
    })
    try {
      root().setAttribute('data-a63-theme', 'terminal')
      expect(width('--a63-overlay-border-width')).toBe('1px')
      root().setAttribute('data-a63-theme', 'retro')
      for (const token of [
        '--a63-overlay-border-width',
        '--a63-field-border-width',
        '--a63-choice-border-width',
        '--a63-control-outline-border-width',
        '--a63-surface-border-width',
      ])
        expect(width(token), token).toBe('1px')
    } finally {
      await session.send('Emulation.setEmulatedMedia', { features: [] })
    }
  })

  it.each([
    ['no mode', {}],
    ['light', { 'data-a63-mode': 'light' }],
    ['dark', { 'data-a63-mode': 'dark' }],
  ] as const)(
    'macos answers more contrast and less transparency on the page itself, in %s',
    async (_, attributes) => {
      const session = cdp() as { send: (method: string, params: object) => Promise<unknown> }
      const probe = document.createElement('i')
      root().append(probe)
      const alpha = (token: string) => {
        probe.style.backgroundColor = `color-mix(in srgb, var(${token}) 100%, transparent)`
        const [, value] = /\/ ([\d.]+)\)$/.exec(getComputedStyle(probe).backgroundColor) ?? []
        return Number(value ?? 1)
      }
      root().setAttribute('data-a63-theme', 'macos')
      for (const [name, value] of Object.entries(attributes)) root().setAttribute(name, value)
      try {
        expect(alpha('--a63-focus-ring')).toBeLessThan(1)
        expect(alpha('--a63-menu-popup-background')).toBeLessThan(1)
        const bright = cssVar('--a63-action-primary')
        await session.send('Emulation.setEmulatedMedia', {
          features: [
            { name: 'prefers-contrast', value: 'more' },
            { name: 'prefers-reduced-transparency', value: 'reduce' },
          ],
        })
        expect(alpha('--a63-focus-ring')).toBe(1)
        expect(cssVar('--a63-action-primary')).not.toBe(bright)
        expect(alpha('--a63-menu-popup-background')).toBe(1)
      } finally {
        await session.send('Emulation.setEmulatedMedia', { features: [] })
        probe.remove()
      }
    }
  )

  it('macos keeps the control text of the iOS language and of a phone', () => {
    const sizes = () =>
      ['xs', 'sm', 'md', 'lg', 'xl'].map(step => {
        const probe = document.createElement('i')
        probe.style.fontSize = `var(--a63-control-font-size-${step})`
        root().append(probe)
        const size = getComputedStyle(probe).fontSize
        probe.remove()
        return size
      })
    for (const [name, value] of [
      ['data-a63-design-language', 'ios'],
      ['data-a63-form-factor', 'phone'],
    ] as const) {
      root().setAttribute(name, value)
      root().setAttribute('data-a63-theme', 'modern')
      const environment = sizes()
      root().setAttribute('data-a63-theme', 'macos')
      expect(sizes(), value).toEqual(environment)
      root().removeAttribute(name)
    }
  })

  it('terminal sets every word in the mono face', () => {
    root().setAttribute('data-a63-theme', 'terminal')
    expect(cssVar('--a63-font-app')).toBe(cssVar('--font-family-mono'))
  })

  it('terminal blooms only what is lit: the main action in dark mode, nothing in light', () => {
    root().setAttribute('data-a63-theme', 'terminal')
    root().setAttribute('data-a63-mode', 'dark')
    root().setAttribute('data-a63-brand', 'blue')
    const blue = cssVar('--a63-action-primary-shadow')
    expect(blue).toContain('8px')
    expect(cssVar('--a63-action-control-shadow')).toBe('0 0 #0000')
    root().setAttribute('data-a63-brand', 'green')
    expect(cssVar('--a63-action-primary-shadow'), 'the bloom takes the brand').not.toBe(blue)

    root().setAttribute('data-a63-mode', 'light')
    expect(cssVar('--a63-action-primary-shadow')).toBe('0 0 #0000')
  })

  it('terminal marks what is chosen in reverse video', () => {
    root().setAttribute('data-a63-theme', 'terminal')
    for (const mode of ['light', 'dark']) {
      root().setAttribute('data-a63-mode', mode)
      const ink = cssVar('--a63-text-primary')
      const screen = cssVar('--a63-surface-page')
      for (const part of ['segment-selected', 'toggle-on', 'menu-highlight']) {
        expect(cssVar(`--a63-${part}-background`), `${mode} ${part}`).toBe(ink)
        expect(cssVar(`--a63-${part}-foreground`), `${mode} ${part}`).toBe(screen)
      }
    }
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
    for (const theme of ['modern', 'aqua', 'macos', 'retro', 'terminal', 'windows']) {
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
