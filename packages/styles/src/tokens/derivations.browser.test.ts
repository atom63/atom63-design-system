// The drift check for the evaluated derivations (ADR 0010, Phase 2): every value in
// packages/design/generated/derivations.json, which packages/design computes from the
// expression trees without CSS, must be what Chromium computes from the generated CSS for
// the same look. A difference means the evaluator, the trees or the CSS build disagree.
import { afterEach, describe, expect, it } from 'vitest'

import table from '../../../design/generated/derivations.json'
import { fromOklab, fromOklch, fromSrgb, toRgba } from '../../../design/lib/color.mjs'
import { root } from '../test/apply-styles'
import { isLayered, layeredDrift, readLayered } from '../test/layered'

type Rgba = { r: number; g: number; b: number; a: number }

const num = (text: string, scale = 1) =>
  text === 'none' ? 0 : text.endsWith('%') ? (Number.parseFloat(text) / 100) * scale : Number(text)

/** A colour as Chromium serialises a computed value, or as the table stores it, in sRGB 0–1. */
function rgbaOf(text: string): Rgba {
  const m = /^(rgba?|oklch|oklab|color)\((.*)\)$/.exec(text.trim())
  if (!m) throw new Error(`not a colour: ${text}`)
  const [fn, body] = [m[1], m[2]]
  if (fn === 'rgb' || fn === 'rgba') {
    const parts = body.split(/[\s,/]+/).filter(Boolean)
    const [r, g, b] = parts.slice(0, 3).map(p => num(p, 255) / 255)
    return toRgba(fromSrgb(r, g, b, parts[3] === undefined ? 1 : num(parts[3])))
  }
  const [main, alphaText] = body.split('/').map(s => s.trim())
  const alpha = alphaText === undefined ? 1 : num(alphaText)
  const parts = main.split(/\s+/)
  if (fn === 'color') {
    if (parts[0] !== 'srgb') throw new Error(`colour space ${parts[0]}`)
    const [r, g, b] = parts.slice(1).map(p => num(p))
    return toRgba(fromSrgb(r, g, b, alpha))
  }
  if (fn === 'oklch') {
    const hue = parts[2] === 'none' ? null : num(parts[2])
    return toRgba(fromOklch(num(parts[0]), num(parts[1], 0.4), hue, alpha))
  }
  return toRgba(fromOklab(num(parts[0]), num(parts[1], 0.4), num(parts[2], 0.4), alpha))
}

/** A font stack (`"Geist Mono", monospace`): a list of names, so no function and no number. */
const isFontStack = (text: string) => /^["A-Za-z][^()]*,/.test(text)

const container = document.createElement('div')
container.style.width = '1000px'
const probe = document.createElement('div')
container.appendChild(probe)
document.body.appendChild(container)

/** What Chromium computes for `var(--name)` where the table expects `expected`. */
function computed(name: string, expected: string): string {
  probe.removeAttribute('style')
  if (isLayered(expected)) return readLayered(probe, `var(--${name})`, expected) ?? ''
  if (isFontStack(expected)) {
    probe.style.fontFamily = `var(--${name})`
    return getComputedStyle(probe).fontFamily
  }
  // A layer that is not there (a gradient or transform of none) reads as an image of none.
  if (expected === 'none') {
    probe.style.backgroundImage = `var(--${name})`
    return getComputedStyle(probe).backgroundImage
  }
  const unit = /^-?[\d.]+(px|%|deg|ms)?$/.exec(expected)?.[1] ?? ''
  if (expected.startsWith('oklch(')) {
    probe.style.color = `var(--${name})`
    return getComputedStyle(probe).color
  }
  if (unit === 'ms') {
    probe.style.transitionDuration = `var(--${name})`
    return getComputedStyle(probe).transitionDuration
  }
  if (unit === 'deg') {
    probe.style.rotate = `var(--${name})`
    return getComputedStyle(probe).rotate
  }
  // Lengths and percentages (of the 1000px container) as a margin; plain numbers as px.
  probe.style.marginLeft = unit === '' ? `calc(var(--${name}) * 1px)` : `var(--${name})`
  return getComputedStyle(probe).marginLeft
}

/** Why `actual` (Chromium) is not `expected` (the table), or null when they agree. */
function drift(expected: string, actual: string): string | null {
  if (isLayered(expected)) return layeredDrift(expected, actual, drift)
  if (expected === 'none') return actual === 'none' ? null : `none ≠ ${actual}`
  if (isFontStack(expected)) {
    const names = (text: string) => text.replaceAll(/["']/g, '').replaceAll(/,\s*/g, ', ')
    return names(expected) === names(actual) ? null : `${expected} ≠ ${actual}`
  }
  if (expected.startsWith('oklch(')) {
    const [e, a] = [rgbaOf(expected), rgbaOf(actual)]
    if (Math.abs(e.a - a.a) > 0.005) return `alpha ${e.a} ≠ ${a.a}`
    // Channels of an (almost) transparent colour do not show.
    if (e.a < 0.01) return null
    const off = (['r', 'g', 'b'] as const).find(k => Math.abs(e[k] - a[k]) > 1 / 255)
    return off ? `${off} ${Math.round(e[off] * 255)} ≠ ${Math.round(a[off] * 255)}` : null
  }
  const v = Number.parseFloat(expected)
  const unit = /(px|%|deg|ms)$/.exec(expected)?.[1] ?? ''
  const want = unit === '%' ? v * 10 : unit === 'ms' ? v / 1000 : v
  const got = Number.parseFloat(actual)
  return Math.abs(want - got) <= 0.02 + Math.abs(want) * 1e-4 ? null : `${want} ≠ ${got}`
}

afterEach(() => {
  const el = root()
  for (const attr of ['data-a63-theme', 'data-a63-brand', 'data-a63-mode']) el.removeAttribute(attr)
  el.classList.remove('light', 'dark')
})

describe('evaluated derivations match Chromium', () => {
  table.looks.forEach((look, index) => {
    it(look, () => {
      const [theme, brand, mode] = look.split('/')
      const el = root()
      if (theme !== 'default') el.setAttribute('data-a63-theme', theme)
      el.setAttribute('data-a63-brand', brand)
      el.setAttribute('data-a63-mode', mode)
      el.classList.add(mode)
      const problems: string[] = []
      for (const [name, { values }] of Object.entries(table.tokens)) {
        const expected = Array.isArray(values) ? values[index] : values
        if (expected === null) continue
        const actual = computed(name, expected)
        const why = drift(expected, actual)
        if (why) problems.push(`--${name}: ${expected} vs ${actual} (${why})`)
      }
      expect(problems).toEqual([])
    })
  })
})
