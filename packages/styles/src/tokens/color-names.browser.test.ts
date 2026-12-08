// The brand ramps b1–b6 and the neutral surface ramps n1–n6 took color names, and the
// old names, kept as deprecated aliases for one release, are gone: the old CSS variables
// (--color-b1-500, --color-n2-light-9) resolve to nothing, and the old attribute values
// (data-a63-brand="b2", data-a63-surface="n3") select no ramp, so the element keeps the
// ramp it inherits (the default when no ancestor sets one). The new names keep the values the ramps had before the rename.
import { afterEach, describe, expect, it } from 'vitest'
import { cssVar } from '../test/apply-styles'

const BRANDS = { b1: 'blue', b2: 'orange', b3: 'green', b4: 'pink', b5: 'violet', b6: 'rose' }
const SURFACES = { n1: 'gray', n2: 'mauve', n3: 'slate', n4: 'sage', n5: 'olive', n6: 'sand' }
const BRAND_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
const SURFACE_STEPS = Array.from({ length: 12 }, (_, i) => i + 1)

/** Each ramp's 500 (brand) or light-9 (surface) before the rename, as sRGB. */
const ANCHORS: Record<string, [number, number, number]> = {
  '--color-brand-blue-500': [0x2c, 0x7f, 0xff],
  '--color-brand-orange-500': [0xf7, 0x67, 0x0d],
  '--color-brand-green-500': [0x2a, 0xaf, 0x76],
  '--color-brand-pink-500': [0xe6, 0x43, 0x8d],
  '--color-brand-violet-500': [0x78, 0x36, 0xf2],
  '--color-brand-rose-500': [0xfd, 0x3f, 0x5c],
  '--color-surface-gray-light-9': [0x8d, 0x8d, 0x8d],
  '--color-surface-mauve-light-9': [0x8e, 0x8c, 0x99],
  '--color-surface-slate-light-9': [0x8b, 0x8d, 0x98],
  '--color-surface-sage-light-9': [0x86, 0x8e, 0x8b],
  '--color-surface-olive-light-9': [0x89, 0x8e, 0x87],
  '--color-surface-sand-light-9': [0x8d, 0x8d, 0x86],
}

/** Semantic tokens that follow the brand or the surface axis. */
const SEMANTIC = [
  '--a63-brand-50',
  '--a63-brand-500',
  '--a63-brand-950',
  '--a63-action-primary',
  '--a63-action-primary-hover',
  '--a63-action-primary-foreground',
  '--a63-brand-text',
  '--a63-surface-page',
  '--a63-surface-panel',
  '--a63-surface-muted',
  '--a63-text-primary',
  '--a63-text-secondary',
  '--a63-border-subtle',
  '--a63-media-surface',
]

let scope: HTMLElement | undefined
afterEach(() => scope?.remove())

/** An element with these attributes, whose custom properties resolve under them. */
function scoped(attrs: Record<string, string>): HTMLElement {
  scope?.remove()
  scope = document.createElement('div')
  for (const [name, value] of Object.entries(attrs)) scope.setAttribute(name, value)
  document.body.append(scope)
  return scope
}

/** Custom property values, whitespace collapsed: an inherited value keeps its source's indentation. */
const read = (el: HTMLElement, names: readonly string[]) =>
  Object.fromEntries(
    names.map(name => [
      name,
      getComputedStyle(el).getPropertyValue(name).trim().replace(/\s+/g, ' '),
    ])
  )

describe('primitive variables', () => {
  it('give each brand ramp step under its color name only', () => {
    for (const [old, name] of Object.entries(BRANDS)) {
      for (const step of BRAND_STEPS) {
        expect(cssVar(`--color-brand-${name}-${step}`), `--color-brand-${name}-${step}`).toMatch(
          /^rgba\(/
        )
        expect(cssVar(`--color-${old}-${step}`), `--color-${old}-${step}`).toBe('')
      }
    }
  })

  it('give each surface ramp step, light and dark, under its color name only', () => {
    for (const [old, name] of Object.entries(SURFACES)) {
      for (const mode of ['light', 'dark']) {
        for (const step of SURFACE_STEPS) {
          const variable = `--color-surface-${name}-${mode}-${step}`
          expect(cssVar(variable), variable).toMatch(/^rgba\(/)
          expect(cssVar(`--color-${old}-${mode}-${step}`), `--color-${old}-${mode}-${step}`).toBe(
            ''
          )
        }
      }
    }
  })

  it('keep the values the ramps had before the rename', () => {
    for (const [name, [r, g, b]] of Object.entries(ANCHORS)) {
      expect(cssVar(name), name).toBe(`rgba(${r}, ${g}, ${b}, 1)`)
    }
  })
})

describe('old attribute values', () => {
  for (const mode of ['light', 'dark']) {
    it(`select no brand ramp, so an old brand keeps the default's tokens (${mode})`, () => {
      const fallback = read(scoped({ 'data-a63-mode': mode }), SEMANTIC)
      for (const [old, name] of Object.entries(BRANDS)) {
        const named = read(scoped({ 'data-a63-mode': mode, 'data-a63-brand': name }), SEMANTIC)
        const got = read(scoped({ 'data-a63-mode': mode, 'data-a63-brand': old }), SEMANTIC)
        expect(got, `data-a63-brand="${old}"`).toEqual(fallback)
        if (name !== 'blue') expect(got, `data-a63-brand="${old}"`).not.toEqual(named)
      }
    })

    it(`select no surface palette, so an old surface keeps the default's tokens (${mode})`, () => {
      const fallback = read(scoped({ 'data-a63-mode': mode }), SEMANTIC)
      for (const [old, name] of Object.entries(SURFACES)) {
        const named = read(scoped({ 'data-a63-mode': mode, 'data-a63-surface': name }), SEMANTIC)
        const got = read(scoped({ 'data-a63-mode': mode, 'data-a63-surface': old }), SEMANTIC)
        expect(got, `data-a63-surface="${old}"`).toEqual(fallback)
        if (name !== 'gray') expect(got, `data-a63-surface="${old}"`).not.toEqual(named)
      }
    })
  }
})
