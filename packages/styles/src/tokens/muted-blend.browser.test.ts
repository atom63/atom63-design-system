// Muted ink on media and on a weather face is drawn with mix-blend-mode: plus-lighter
// (`--a63-on-media-muted-blend`, `--a63-weather-muted-blend`): it adds its light to the
// ground instead of mixing white into it, so the line keeps the ground's hue. The pairing
// only holds under three conditions, which these tests pin:
//   - the ink is a translucent white: an opaque or dark ink would add far too much or nothing;
//   - the text has no dark shadow: plus-lighter adds a dark shadow as nothing, so it vanishes;
//   - forced colors turn the blend off: plus-lighter of the system text colour on a light
//     Canvas draws nothing at all.
// It also pins the promise in the weather token's description: on every condition tone the
// muted line reads no lower than the white at 70% opacity it replaced.
import { afterEach, describe, expect, it } from 'vitest'

import { cssVar, root } from '../test/apply-styles'

const THEMES = ['default', 'modern', 'aqua', 'macos', 'retro', 'terminal', 'windows'] as const
const MODES = ['light', 'dark'] as const
const TONES = [
  'clear-day',
  'clear-night',
  'partly-cloudy-day',
  'partly-cloudy-night',
  'overcast',
  'fog',
  'rain',
  'snow',
  'storm',
] as const

afterEach(() => {
  root().removeAttribute('data-a63-theme')
  root().removeAttribute('data-a63-mode')
  root().classList.remove('dark', 'light')
  document.body.replaceChildren()
})

function useLook(theme: (typeof THEMES)[number], mode: (typeof MODES)[number]) {
  if (theme === 'default') root().removeAttribute('data-a63-theme')
  else root().setAttribute('data-a63-theme', theme)
  root().setAttribute('data-a63-mode', mode)
  root().classList.remove('dark', 'light')
  root().classList.add(mode)
}

function weatherFace(tone: string): HTMLElement {
  const face = document.createElement('div')
  face.setAttribute('data-widget-kind', 'weather')
  face.setAttribute('data-weather-tone', tone)
  document.body.append(face)
  return face
}

const value = (element: Element, name: string) =>
  getComputedStyle(element).getPropertyValue(name).trim()

/** Any CSS colour as sRGB 0–255 with alpha 0–1, through a canvas pixel. */
function rgba(color: string): [number, number, number, number] {
  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('no 2d context')
  context.clearRect(0, 0, 1, 1)
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data
  return [r, g, b, a / 255]
}

/** A colour token resolved on an element, as sRGB. */
function colorOn(element: Element, name: string): [number, number, number, number] {
  const probe = document.createElement('span')
  probe.style.color = `var(${name})`
  element.append(probe)
  const resolved = getComputedStyle(probe).color
  probe.remove()
  return rgba(resolved)
}

const linear = (channel: number) => {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const luminance = ([r, g, b]: readonly number[]) =>
  0.2126 * linear(r ?? 0) + 0.7152 * linear(g ?? 0) + 0.0722 * linear(b ?? 0)
const contrast = (a: readonly number[], b: readonly number[]) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return ((high ?? 0) + 0.05) / ((low ?? 0) + 0.05)
}

/** The ink drawn over an opaque ground with a blend, per the Compositing spec in sRGB. */
function composite(
  ink: readonly number[],
  ground: readonly number[],
  blend: string
): [number, number, number] {
  const alpha = ink[3] ?? 1
  const channel = (i: number) =>
    blend === 'plus-lighter'
      ? Math.min(255, (ground[i] ?? 0) + (ink[i] ?? 0) * alpha)
      : (ground[i] ?? 0) * (1 - alpha) + (ink[i] ?? 0) * alpha
  return [channel(0), channel(1), channel(2)]
}

describe('muted ink blends', () => {
  it('the on-media muted ink is a translucent white drawn with plus-lighter', () => {
    const [r, g, b, a] = rgba(cssVar('--a63-on-media-muted-foreground'))
    expect([r, g, b]).toEqual([255, 255, 255])
    expect(a).toBeGreaterThan(0)
    expect(a).toBeLessThan(1)
    expect(cssVar('--a63-on-media-muted-blend')).toBe('plus-lighter')
  })

  for (const theme of THEMES) {
    for (const mode of MODES) {
      it(`${theme} ${mode}: weather muted ink is plus-lighter only as a translucent white with no shadow`, () => {
        useLook(theme, mode)
        const face = weatherFace('clear-day')
        const blend = value(face, '--a63-weather-muted-blend')
        expect(['plus-lighter', 'normal']).toContain(blend)
        if (blend !== 'plus-lighter') return
        const [r, g, b, a] = colorOn(face, '--a63-weather-muted-foreground')
        expect([r, g, b], 'plus-lighter needs a white ink').toEqual([255, 255, 255])
        expect(a, 'plus-lighter needs a translucent ink').toBeLessThan(1)
        expect(value(face, '--a63-weather-text-shadow'), 'plus-lighter drops a dark shadow').toBe(
          'none'
        )
      })
    }
  }

  for (const tone of TONES) {
    it(`default: on ${tone} the muted line reads no lower than white at 70% opacity`, () => {
      useLook('default', 'light')
      const face = weatherFace(tone)
      const blend = value(face, '--a63-weather-muted-blend')
      const ink = colorOn(face, '--a63-weather-muted-foreground')
      for (const end of ['--a63-weather-condition-start', '--a63-weather-condition-end']) {
        const ground = colorOn(face, end)
        const drawn = composite(ink, ground, blend)
        const before = composite([255, 255, 255, 0.7], ground, 'normal')
        expect(
          contrast(drawn, ground) + 0.01,
          `${tone} ${end}: ${drawn.join()} on ${ground.join()}`
        ).toBeGreaterThanOrEqual(contrast(before, ground))
      }
    })
  }

  it('a default theme scope nested in aqua draws weather muted ink with plus-lighter again', () => {
    useLook('aqua', 'dark')
    expect(cssVar('--a63-weather-muted-blend')).toBe('normal')
    const inner = document.createElement('div')
    inner.setAttribute('data-a63-theme', 'modern')
    document.body.append(inner)
    const face = document.createElement('div')
    face.setAttribute('data-widget-kind', 'weather')
    face.setAttribute('data-weather-tone', 'clear-night')
    inner.append(face)
    expect(value(face, '--a63-weather-muted-blend')).toBe('plus-lighter')
  })

  it('forced colors turn both blends to normal on the root and every theme scope', () => {
    const found = new Map<string, string>()
    const walk = (rules: CSSRuleList, inForced: boolean) => {
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSMediaRule) {
          walk(rule.cssRules, inForced || /forced-colors:\s*active/.test(rule.conditionText))
        } else if (rule instanceof CSSLayerBlockRule || rule instanceof CSSSupportsRule) {
          walk(rule.cssRules, inForced)
        } else if (rule instanceof CSSImportRule && rule.styleSheet) {
          walk(rule.styleSheet.cssRules, inForced)
        } else if (inForced && rule instanceof CSSStyleRule) {
          const selectors = rule.selectorText.split(',').map(selector => selector.trim())
          if (!selectors.includes(':root') || !selectors.includes('[data-a63-theme]')) continue
          for (const name of ['--a63-on-media-muted-blend', '--a63-weather-muted-blend']) {
            const declared = rule.style.getPropertyValue(name).trim()
            if (declared) found.set(name, declared)
          }
        }
      }
    }
    for (const sheet of Array.from(document.styleSheets)) walk(sheet.cssRules, false)
    expect(found.get('--a63-on-media-muted-blend')).toBe('normal')
    expect(found.get('--a63-weather-muted-blend')).toBe('normal')
  })

  /* The condition faces are media-like: white ink on a sky. Every tone, in every look that
     paints the condition gradient (the others draw their own material), keeps the primary
     ink and the muted line at 4.5:1 at both ends of the gradient, after the mode mix. */
  for (const theme of THEMES) {
    for (const mode of MODES) {
      it(`${theme} ${mode}: every condition tone holds 4.5:1 for primary and muted ink`, () => {
        useLook(theme, mode)
        const failures: string[] = []
        for (const tone of TONES) {
          const face = weatherFace(tone)
          if (value(face, '--a63-weather-background-image') !== '') return
          const ink = colorOn(face, '--a63-weather-foreground')
          const muted = colorOn(face, '--a63-weather-muted-foreground')
          const blend = value(face, '--a63-weather-muted-blend')
          for (const end of ['start', 'end']) {
            const probe = document.createElement('span')
            probe.style.color = `color-mix(in oklch, var(--a63-weather-condition-${end}) var(--a63-weather-condition-color-strength), var(--a63-weather-condition-mode-color))`
            face.append(probe)
            const ground = rgba(getComputedStyle(probe).color)
            probe.remove()
            const primary = contrast(composite(ink, ground, 'normal'), ground)
            const secondary = contrast(composite(muted, ground, blend), ground)
            if (primary < 4.5 || secondary < 4.5)
              failures.push(
                `${tone} ${end}: primary ${primary.toFixed(2)}, muted ${secondary.toFixed(2)}`
              )
          }
          face.remove()
        }
        expect(failures).toEqual([])
      })
    }
  }
})
