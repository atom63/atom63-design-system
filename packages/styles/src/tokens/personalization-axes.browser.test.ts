import { afterEach, describe, expect, it } from 'vitest'
import { cssVar, resetRoot, root } from '../test/apply-styles'

afterEach(resetRoot)

describe('@atom63/styles cascade harness', () => {
  it('applies the foundation: --radius-multiplier defaults to 1', () => {
    expect(cssVar('--radius-multiplier')).toBe('1')
  })
})

describe('radius scale axis', () => {
  it('maps each [data-a63-radius] value to --radius-multiplier', () => {
    const el = root()
    const cases: Array<[string, string]> = [
      ['none', '0'],
      ['subtle', '0.5'],
      ['default', '1'],
      ['round', '1.5'],
    ]
    for (const [value, expected] of cases) {
      el.setAttribute('data-a63-radius', value)
      expect(cssVar('--radius-multiplier')).toBe(expected)
    }
  })

  it('re-resolves the derived --radius-lg when the multiplier changes', () => {
    root().setAttribute('data-a63-radius', 'none')
    // Custom properties are only substituted, not calc-evaluated, until consumed
    // by a real property — so resolve --radius-lg through an element's border-radius.
    const probe = document.createElement('div')
    probe.style.borderRadius = 'var(--radius-lg)'
    document.body.appendChild(probe)
    // --radius-lg = corner-radius(10px) * multiplier(0) => 0px
    expect(getComputedStyle(probe).borderRadius).toBe('0px')
    probe.remove()
  })

  it('keeps --radius-full on the scale curve (2× xl), not a fixed 9999px pill', () => {
    const probe = document.createElement('div')
    probe.style.borderRadius = 'var(--radius-full)'
    document.body.appendChild(probe)

    // default: xl = 10 * 1.4 * 1 = 14px → full = 28px
    expect(getComputedStyle(probe).borderRadius).toBe('28px')

    root().setAttribute('data-a63-radius', 'none')
    expect(getComputedStyle(probe).borderRadius).toBe('0px')

    root().setAttribute('data-a63-radius', 'round')
    // xl = 10 * 1.4 * 1.5 = 21px → full = 42px
    expect(getComputedStyle(probe).borderRadius).toBe('42px')
    probe.remove()
  })

  it('keeps --radius-pill a fixed 9999px pill on every radius axis value', () => {
    const probe = document.createElement('div')
    probe.style.borderRadius = 'var(--radius-pill)'
    document.body.appendChild(probe)

    expect(getComputedStyle(probe).borderRadius).toBe('9999px')
    for (const value of ['none', 'subtle', 'default', 'round']) {
      root().setAttribute('data-a63-radius', value)
      expect(getComputedStyle(probe).borderRadius).toBe('9999px')
    }
    probe.remove()
  })

  it('keeps avatar radius circular by default while still following the radius axis', () => {
    const probe = document.createElement('div')
    probe.style.borderRadius = 'var(--a63-avatar-radius)'
    document.body.appendChild(probe)

    expect(getComputedStyle(probe).borderRadius).toBe('50%')

    root().setAttribute('data-a63-radius', 'none')
    expect(getComputedStyle(probe).borderRadius).toBe('0px')

    root().setAttribute('data-a63-radius', 'subtle')
    expect(getComputedStyle(probe).borderRadius).toBe('14px')

    root().setAttribute('data-a63-radius', 'round')
    expect(getComputedStyle(probe).borderRadius).toBe('50%')
    probe.remove()
  })
})

describe('radius axis over the theme', () => {
  const SQUARE = {
    modern: false,
    aqua: false,
    macos: false,
    retro: true,
    terminal: true,
    windows: false,
  }
  // The Mac's menu holds its rows 5px from its edge, with no gap between them.
  const MENU = { popup: '4px', gap: '2px' }
  const menuOf = (theme: string) => (theme === 'macos' ? { popup: '5px', gap: '0px' } : MENU)
  const scope = (attributes: Record<string, string>, parent: Element = document.body) => {
    const el = document.createElement('div')
    for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value)
    parent.append(el)
    return el
  }
  const draw = (parent: Element, property: 'borderRadius' | 'padding', value: string) => {
    const probe = scope({}, parent)
    probe.style[property] = value
    return getComputedStyle(probe)[property]
  }

  it.each(Object.entries(SQUARE))(
    '%s starts from its own corners (square: %s)',
    (theme, square) => {
      for (const attributes of [
        { 'data-a63-theme': theme },
        { 'data-a63-theme': theme, 'data-a63-radius': 'theme' },
      ]) {
        const el = scope(attributes)
        expect(draw(el, 'borderRadius', 'var(--radius-lg)')).toBe(square ? '0px' : '10px')
        expect(draw(el, 'borderRadius', 'var(--a63-avatar-radius)')).toBe(square ? '0px' : '50%')
        expect(draw(el, 'padding', 'var(--a63-menu-popup-padding)')).toBe(
          square ? '0px' : menuOf(theme).popup
        )
        expect(draw(el, 'padding', 'var(--a63-menu-gap)')).toBe(square ? '0px' : menuOf(theme).gap)
        el.remove()
      }
    }
  )

  it.each(Object.keys(SQUARE))('lets every chosen radius win over %s, nested or not', theme => {
    const cases = { none: '0px', subtle: '5px', default: '10px', round: '15px' }
    for (const [radius, expected] of Object.entries(cases)) {
      const own = scope({ 'data-a63-theme': theme, 'data-a63-radius': radius })
      const outer = scope({ 'data-a63-radius': radius })
      const nested = scope({ 'data-a63-theme': theme }, outer)
      for (const el of [own, nested])
        expect(draw(el, 'borderRadius', 'var(--radius-lg)')).toBe(expected)
      own.remove()
      outer.remove()
    }
  })

  it.each(Object.keys(SQUARE))(
    'keeps the menu rows of %s inside the popup at every radius',
    theme => {
      for (const radius of ['theme', 'none', 'subtle', 'default', 'round']) {
        const own = scope({ 'data-a63-theme': theme, 'data-a63-radius': radius })
        const outer = scope({ 'data-a63-theme': theme })
        const nested = scope({ 'data-a63-radius': radius }, outer)
        for (const el of [own, nested]) {
          // A row's margin reaches into the popup's padding, never past it.
          const room =
            'calc(var(--a63-menu-popup-padding) + var(--a63-menu-item-margin-inline, 0px))'
          const probe = scope({}, el)
          probe.style.marginInlineStart = room
          expect(
            parseFloat(getComputedStyle(probe).marginInlineStart),
            radius
          ).toBeGreaterThanOrEqual(0)
        }
        own.remove()
        outer.remove()
      }
    }
  )

  it('starts a nested theme from its own corners, and lets a nested scope follow the theme again', () => {
    const retro = scope({ 'data-a63-theme': 'retro' })
    const modern = scope({ 'data-a63-theme': 'modern' }, retro)
    expect(draw(modern, 'borderRadius', 'var(--radius-lg)')).toBe('10px')
    const chosen = scope({ 'data-a63-radius': 'round' }, retro)
    const follow = scope({ 'data-a63-radius': 'theme' }, chosen)
    expect(draw(chosen, 'borderRadius', 'var(--radius-lg)')).toBe('15px')
    expect(draw(follow, 'borderRadius', 'var(--radius-lg)')).toBe('0px')
    retro.remove()
  })
})

describe('nested personalization scopes', () => {
  function nested(attributes: Record<string, string>, style: Partial<CSSStyleDeclaration>) {
    const scope = document.createElement('div')
    for (const [name, value] of Object.entries(attributes)) scope.setAttribute(name, value)
    const probe = document.createElement('div')
    Object.assign(probe.style, style)
    scope.appendChild(probe)
    document.body.appendChild(scope)
    return { probe, remove: () => scope.remove() }
  }

  it('recomputes the radius ramp on a nested [data-a63-radius] scope', () => {
    const { probe, remove } = nested(
      { 'data-a63-radius': 'round' },
      {
        borderRadius: 'var(--radius-lg)',
      }
    )
    // lg = 10px * 1.5 inside the scope, while :root stays at 10px
    expect(getComputedStyle(probe).borderRadius).toBe('15px')
    remove()
  })

  it('keeps a theme control radius inside a nested radius scope', () => {
    const theme = document.createElement('div')
    theme.setAttribute('data-a63-theme', 'aqua')
    document.body.appendChild(theme)
    const scope = document.createElement('div')
    scope.setAttribute('data-a63-radius', 'none')
    const probe = document.createElement('div')
    probe.style.borderRadius = 'var(--a63-control-radius)'
    scope.appendChild(probe)
    theme.appendChild(scope)
    // aqua's control radius is the md step, which the none scope takes to 0
    expect(getComputedStyle(probe).borderRadius).toBe('0px')
    scope.setAttribute('data-a63-radius', 'round')
    // md = 10px * 0.8 * 1.5
    expect(getComputedStyle(probe).borderRadius).toBe('12px')
    theme.remove()
  })

  it('gives floating glass the corner of its theme, on nested theme and radius scopes too', () => {
    const themed = document.createElement('div')
    const scoped = document.createElement('div')
    const probe = document.createElement('div')
    probe.style.borderRadius = 'var(--a63-glass-radius)'
    scoped.append(probe)
    themed.append(scoped)
    document.body.append(themed)
    const corner = () => getComputedStyle(probe).borderTopLeftRadius
    expect(corner()).toBe('22px')
    themed.dataset.a63Theme = 'aqua'
    expect(corner()).toBe('6px')
    scoped.dataset.a63Radius = 'round'
    expect(corner()).toBe('9px')
    themed.dataset.a63Theme = 'macos'
    expect(corner()).toBe('33px')
    scoped.dataset.a63Radius = 'none'
    expect(corner()).toBe('0px')
    themed.remove()
  })

  it('recomputes the type steps on a nested [data-a63-type-scale] scope', () => {
    const { probe, remove } = nested(
      { 'data-a63-type-scale': 'large' },
      {
        fontSize: 'var(--typography-base-font-size)',
      }
    )
    // base 15px * 1.2 inside the scope
    expect(getComputedStyle(probe).fontSize).toBe('18px')
    remove()
  })
})

describe('type scale axis', () => {
  it('maps each [data-a63-type-scale] value to --typography-scale', () => {
    const el = root()
    const cases: Array<[string, string]> = [
      ['compact', '0.9'],
      ['normal', '1'],
      ['comfortable', '1.1'],
      ['large', '1.2'],
    ]
    for (const [value, expected] of cases) {
      el.setAttribute('data-a63-type-scale', value)
      expect(cssVar('--typography-scale')).toBe(expected)
    }
  })

  it('re-resolves a derived type token when the scale changes', () => {
    root().setAttribute('data-a63-type-scale', 'compact')
    // Custom props aren't calc-evaluated until consumed by a real property, so
    // resolve --typography-base-font-size through an element's font-size.
    const probe = document.createElement('div')
    probe.style.fontSize = 'var(--typography-base-font-size)'
    document.body.appendChild(probe)
    // base font-size 15px * 0.9 = 13.5px
    expect(getComputedStyle(probe).fontSize).toBe('13.5px')
    probe.remove()
  })
})

/** The weight a control draws at: the token is an expression, so read what it computes to. */
function controlFontWeight() {
  const probe = document.createElement('span')
  probe.style.fontWeight = 'var(--a63-control-font-weight)'
  document.body.append(probe)
  const { fontWeight } = getComputedStyle(probe)
  probe.remove()
  return fontWeight
}

describe('font family axis', () => {
  it('defaults --a63-font-app to the sans stack and publishes medium weight', () => {
    expect(cssVar('--a63-font-app')).toContain('Geist')
    expect(cssVar('--font-weight-medium')).toBe('500')
  })

  it('remaps --a63-font-app per [data-a63-font]', () => {
    const el = root()
    el.setAttribute('data-a63-font', 'serif')
    expect(cssVar('--a63-font-app')).toContain('Brawler')

    el.setAttribute('data-a63-font', 'mono')
    expect(cssVar('--a63-font-app')).toContain('Geist Mono')

    el.setAttribute('data-a63-font', 'pixel')
    // Pixel resolves to Doto (Google Fonts) — the self-hosted Geist Pixel faces
    // were retired when the apps moved their pixel axis to Doto.
    expect(cssVar('--a63-font-app')).toContain('Doto')
  })

  it("follows the theme's control face by default, and lets a chosen font win over it", () => {
    const el = root()
    el.setAttribute('data-a63-theme', 'terminal')
    expect(cssVar('--a63-control-font-family')).toContain('Geist Mono')
    el.setAttribute('data-a63-font', 'theme')
    expect(cssVar('--a63-control-font-family')).toContain('Geist Mono')

    el.setAttribute('data-a63-font', 'serif')
    expect(cssVar('--a63-control-font-family')).toContain('Brawler')
    // Sans is a choice too, not the same as no choice.
    el.setAttribute('data-a63-font', 'sans')
    expect(cssVar('--a63-control-font-family')).not.toContain('Geist Mono')
  })

  it("gives all text the theme's face, in a nested theme too, until a font is chosen", () => {
    const el = root()
    const theme = document.createElement('div')
    theme.setAttribute('data-a63-theme', 'aqua')
    document.body.append(theme)
    const app = () => getComputedStyle(theme).getPropertyValue('--a63-font-app')
    const control = () => getComputedStyle(theme).getPropertyValue('--a63-control-font-family')
    expect(cssVar('--a63-font-app')).toContain('Geist')
    expect(app()).toContain('Lucida Grande')
    expect(control()).toContain('Lucida Grande')

    el.setAttribute('data-a63-font', 'serif')
    expect(app()).toContain('Brawler')
    expect(control()).toContain('Brawler')
    theme.setAttribute('data-a63-font', 'theme')
    expect(app()).toContain('Lucida Grande')
  })

  it('carries a chosen font into a nested theme, and lets a nested scope follow the theme again', () => {
    root().setAttribute('data-a63-font', 'pixel')
    const theme = document.createElement('div')
    theme.setAttribute('data-a63-theme', 'terminal')
    const follow = document.createElement('div')
    follow.setAttribute('data-a63-font', 'theme')
    theme.append(follow)
    document.body.append(theme)
    const face = (el: HTMLElement) =>
      getComputedStyle(el).getPropertyValue('--a63-control-font-family')
    expect(face(theme)).toContain('Doto')
    expect(face(follow)).toContain('Geist Mono')
    theme.remove()
  })

  it('raises the weights for pixel, whose thin dots vanish at 400', () => {
    const el = root()
    el.setAttribute('data-a63-font', 'pixel')
    expect(cssVar('--font-weight-normal')).toBe('800')
    expect(cssVar('--a63-type-body-font-weight-medium')).toBe('900')
    expect(controlFontWeight()).toBe('900')
    // iOS draws controls at 600 or heavier; the pixel weight is heavier.
    el.setAttribute('data-a63-design-language', 'ios')
    expect(controlFontWeight()).toBe('900')
    el.setAttribute('data-a63-font', 'sans')
    expect(controlFontWeight()).toBe('600')
  })
})

describe('os axis', () => {
  it('defaults to macOS window-action geometry on :root', () => {
    expect(cssVar('--a63-os-window-action-width')).toBe('1.5rem')
    expect(cssVar('--a63-os-window-action-gap')).toBe('0rem')
    expect(cssVar('--a63-os-window-control-style')).toBe('traffic')
    // Compat alias for OS63 chrome
    expect(cssVar('--os-window-action-width')).toBe('1.5rem')
  })

  it('applies Windows caption geometry under [data-a63-os=windows]', () => {
    const el = root()
    el.setAttribute('data-a63-os', 'windows')
    expect(cssVar('--a63-os-window-action-width')).toBe('2.875rem')
    expect(cssVar('--a63-os-window-action-height')).toBe('100%')
    expect(cssVar('--a63-os-window-action-gap')).toBe('0rem')
    expect(cssVar('--a63-os-window-action-indicator-size')).toBe('100%')
    expect(cssVar('--a63-os-window-control-style')).toBe('caption')
    expect(cssVar('--os-window-action-width')).toBe('2.875rem')
    expect(cssVar('--os-launcher-height')).toBe('3rem')
    expect(cssVar('--a63-os-flyout-width-start-menu')).toBe('42rem')
    expect(cssVar('--os-flyout-width-start-menu')).toBe('42rem')
    expect(cssVar('--a63-os-caption-close-foreground')).not.toBe('')
  })

  it('gives every taskbar item one corner, Task View included', () => {
    const el = root()
    el.setAttribute('data-a63-os', 'windows')
    const bar = document.createElement('div')
    bar.dataset.slot = 'os-launcher'
    bar.dataset.launcherVariant = 'taskbar'
    const slots = ['os-launcher-item', 'os-launcher-task-view', 'os-launcher-widgets']
    bar.append(
      ...slots.map(slot => {
        const item = document.createElement('button')
        item.dataset.slot = slot
        return item
      })
    )
    document.body.append(bar)
    const corners = Array.from(bar.children, item => getComputedStyle(item).borderTopLeftRadius)
    bar.remove()
    expect(new Set(corners)).toEqual(new Set(['6px']))
  })

  it('restates macOS under [data-a63-os=macos]', () => {
    const el = root()
    el.setAttribute('data-a63-os', 'windows')
    el.setAttribute('data-a63-os', 'macos')
    expect(cssVar('--a63-os-window-action-width')).toBe('1.5rem')
    expect(cssVar('--a63-os-control-side')).toBe('left')
  })
})

describe('auto brand ramp', () => {
  // The primary action uses step 600 of the ramp, which keeps white text at
  // WCAG AA contrast (see tokens/brand.css).
  it('falls back to the blue ramp when no --color-auto-* is set', () => {
    const el = root()
    el.setAttribute('data-a63-brand', 'auto')
    // --a63-action-primary = --a63-brand-600 = var(--color-auto-600, var(--color-brand-blue-600))
    const primary = cssVar('--a63-action-primary')
    const blue = getComputedStyle(el).getPropertyValue('--color-brand-blue-600').trim()
    expect(primary).toBe(blue)
    expect(primary).not.toBe('')
  })

  it('uses the extracted --color-auto ramp when present', () => {
    const el = root()
    el.setAttribute('data-a63-brand', 'auto')
    el.style.setProperty('--color-auto-600', 'rgb(10, 20, 30)')
    expect(cssVar('--a63-action-primary')).toBe('rgb(10, 20, 30)')
  })
})

describe('design language axis', () => {
  /**
   * Resolve a control token through a real property — custom properties are
   * substituted, not calc-evaluated, until something consumes them.
   */
  function resolvedHeight(size: string): string {
    const probe = document.createElement('div')
    probe.style.height = `var(--a63-control-height-${size})`
    document.body.appendChild(probe)
    const value = getComputedStyle(probe).height
    probe.remove()
    return value
  }

  it('leaves the control ramp on the web defaults when unset', () => {
    expect(resolvedHeight('xs')).toBe('24px')
    expect(resolvedHeight('md')).toBe('32px')
    expect(controlFontWeight()).toBe('500')
  })

  it('actually applies the iOS control ramp', () => {
    // Regression guard: [data-a63-design-language] and control.css's `:root`
    // have the SAME (0,1,0) specificity, so this only works while contracts/
    // index.css imports control.css BEFORE environment.css. When that order was
    // reversed the entire iOS design language was silently inert.
    root().setAttribute('data-a63-design-language', 'ios')

    expect(resolvedHeight('xs')).toBe('36px')
    expect(resolvedHeight('sm')).toBe('40px')
    expect(resolvedHeight('md')).toBe('44px')
    expect(resolvedHeight('lg')).toBe('48px')
    expect(resolvedHeight('xl')).toBe('52px')
    expect(controlFontWeight()).toBe('600')
    expect(cssVar('--a63-control-press-transform')).toBe('scale(0.97)')
  })

  it('tightens row block padding so rows land on the control ramp', () => {
    // Web rows pad their way to height; iOS rows let the ramp floor them, which
    // lands rows on the heights measured in shipping iOS apps (~44pt single
    // line, ~59pt two-line). Apple publishes no iOS row height.
    const probe = document.createElement('div')
    probe.style.height = 'var(--a63-row-padding-block-md)'
    document.body.appendChild(probe)
    expect(getComputedStyle(probe).height).toBe('16px')

    root().setAttribute('data-a63-design-language', 'ios')
    expect(getComputedStyle(probe).height).toBe('8px')
    probe.remove()
  })
})

describe('input axis', () => {
  it('adds hit area on touch and leaves the rendered floors to the design language', () => {
    // Decision 2026-12-14: visual size follows the design language; touch only
    // raises the interaction floors. Raising rendered geometry on touch is what
    // inflated web menus, sidebars and tabs on a phone (#801).
    root().setAttribute('data-a63-input', 'touch')
    expect(cssVar('--a63-control-min-size')).toBe('1.5rem')
    expect(cssVar('--a63-row-min-size')).toBe('1.5rem')
    expect(cssVar('--a63-control-min-target')).toBe('2.75rem')
    expect(cssVar('--a63-row-min-target')).toBe('2.75rem')
  })

  it('takes the rendered floors from the iOS language on any pointer', () => {
    root().setAttribute('data-a63-design-language', 'ios')
    root().setAttribute('data-a63-input', 'pointer')
    expect(cssVar('--a63-control-min-size')).toBe('2rem')
    expect(cssVar('--a63-row-min-size')).toBe('2.75rem')
    expect(cssVar('--a63-control-min-target')).toBe('1.5rem')
  })

  it('drops both floors back to the pointer minimum', () => {
    root().setAttribute('data-a63-input', 'pointer')
    expect(cssVar('--a63-control-min-size')).toBe('1.5rem')
    expect(cssVar('--a63-control-min-target')).toBe('1.5rem')
    expect(cssVar('--a63-row-min-target')).toBe('1.5rem')
  })
})

describe('panel axis', () => {
  /** A token's colour and backdrop as a real element paints them. */
  const paint = (scope: HTMLElement = document.body) => {
    const probe = document.createElement('div')
    probe.style.backgroundColor = 'var(--a63-surface-panel)'
    probe.style.color = 'var(--a63-surface-overlay)'
    probe.style.backdropFilter = 'var(--a63-surface-backdrop)'
    probe.style.outlineColor = 'var(--a63-surface-page)'
    scope.appendChild(probe)
    const style = getComputedStyle(probe)
    const result = {
      panel: style.backgroundColor,
      overlay: style.color,
      page: style.outlineColor,
      backdrop: style.backdropFilter,
    }
    probe.remove()
    return result
  }
  const alphaOf = (color: string) => {
    const match = color.match(/\/\s*([\d.]+)\)$/) ?? color.match(/rgba\([^)]*,\s*([\d.]+)\)$/)
    return match ? Number(match[1]) : 1
  }

  it('keeps the panel and overlay fills opaque with no backdrop by default', () => {
    const { panel, overlay, backdrop } = paint()
    expect(alphaOf(panel)).toBe(1)
    expect(alphaOf(overlay)).toBe(1)
    expect(backdrop).toBe('none')
  })

  it('makes the panel and overlay fills 80% opaque and blurs behind them when translucent', () => {
    const solid = paint()
    root().setAttribute('data-a63-panel', 'translucent')
    const translucent = paint()
    expect(alphaOf(translucent.panel)).toBeCloseTo(0.8, 2)
    expect(alphaOf(translucent.overlay)).toBeCloseTo(0.8, 2)
    expect(translucent.backdrop).toContain('blur(40px)')
    // The page fill is not a panel and stays as it was.
    expect(translucent.page).toBe(solid.page)
  })

  it('lets a nested scope switch back to solid and a nested theme scope follow the axis', () => {
    root().setAttribute('data-a63-panel', 'translucent')
    const solid = document.createElement('div')
    solid.setAttribute('data-a63-panel', 'solid')
    const theme = document.createElement('div')
    theme.setAttribute('data-a63-theme', 'modern')
    document.body.append(solid, theme)
    expect(alphaOf(paint(solid).panel)).toBe(1)
    expect(paint(solid).backdrop).toBe('none')
    expect(alphaOf(paint(theme).panel)).toBeCloseTo(0.8, 2)
    expect(paint(theme).backdrop).toContain('blur(40px)')
    solid.remove()
    theme.remove()
  })

  it("lowers the opacity of a theme's own panel fill and keeps its backdrop", () => {
    root().setAttribute('data-a63-theme', 'aqua')
    const solid = paint()
    expect(alphaOf(solid.panel)).toBe(1)
    root().setAttribute('data-a63-panel', 'translucent')
    const translucent = paint()
    expect(alphaOf(translucent.panel)).toBeCloseTo(0.8, 2)
    expect(translucent.backdrop).toBe(solid.backdrop)
  })
})

describe('panel axis: text on a translucent panel', () => {
  /** A colour painted over another on a 1px canvas, read back as sRGB 0-255. */
  const composite = (...layers: string[]) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d', { colorSpace: 'srgb' })!
    for (const layer of layers) {
      context.fillStyle = layer
      context.fillRect(0, 0, 1, 1)
    }
    return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)]
  }
  const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb.map(c => {
      const s = c / 255
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
  }
  const ratio = (a: number[], b: number[]) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
    return (hi! + 0.05) / (lo! + 0.05)
  }
  const resolve = (name: string) => {
    const probe = document.createElement('div')
    probe.style.color = `var(${name})`
    document.body.appendChild(probe)
    const value = getComputedStyle(probe).color
    probe.remove()
    return value
  }

  it('keeps every text role at 4.5:1 on a translucent panel and overlay over the page', () => {
    const failures: string[] = []
    for (const theme of ['modern', 'aqua', 'macos', 'retro', 'terminal', 'windows'])
      for (const mode of ['light', 'dark'])
        for (const tint of [0, 50, 100]) {
          const el = root()
          el.setAttribute('data-a63-theme', theme)
          el.setAttribute('data-a63-mode', mode)
          el.classList.toggle('dark', mode === 'dark')
          el.style.setProperty('--a63-surface-tint', `${tint}%`)
          el.setAttribute('data-a63-panel', 'translucent')
          const page = resolve('--a63-surface-page')
          for (const fill of ['--a63-surface-panel', '--a63-surface-overlay']) {
            const ground = composite(page, resolve(fill))
            for (const text of [
              '--a63-text-primary',
              '--a63-text-secondary',
              '--a63-text-tertiary',
            ]) {
              const value = ratio(composite(page, resolve(fill), resolve(text)), ground)
              if (value < 4.5)
                failures.push(
                  `${theme}/${mode} tint ${tint}%: ${text} on ${fill} ${value.toFixed(2)}`
                )
            }
          }
          resetRoot()
        }
    expect(failures).toEqual([])
  })
})
