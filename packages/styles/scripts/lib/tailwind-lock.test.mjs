// The locked Tailwind theme (roadmap N6): `@atom63/styles/tailwind` exposes semantic colour roles
// only, and `@atom63/styles/tailwind/open` brings the primitives back on purpose.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

import { scanSource, tokenTiers } from '../../../eslint-plugin/src/core/craft.mjs'
import { generates, loadTailwind } from './tailwind-theme.mjs'

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const locked = await loadTailwind(['@atom63/styles', '@atom63/styles/tailwind'])
const open = await loadTailwind(['@atom63/styles', '@atom63/styles/tailwind/open'])
const tailwindDefault = await loadTailwind([])

/** The theme's `--color-*` keys and values. */
const colourKeys = ({ design }) =>
  new Map(
    [...design.theme.entries()]
      .filter(([key]) => key.startsWith('--color-'))
      .map(([key, { value }]) => [key, String(value)])
  )
/** `oklch(63.7% 0.237 25.331)` and `oklch(0.637 0.237 25.331)` as one form; hue `none` is 0. */
function oklch(value) {
  const [l, c, h] = /oklch\(([^)]+)\)/.exec(value)[1].trim().split(/\s+/)
  const lightness = l.endsWith('%') ? Number.parseFloat(l) / 100 : Number(l)
  return [Number(lightness.toFixed(4)), Number(c), h === 'none' ? 0 : Number(h)].join(' ')
}

/* Known-bad fixture: one class per kind of primitive the lock removes. */
const PRIMITIVES = [
  'bg-red-500', // Tailwind's default palette
  'text-white', // Tailwind's default white and black
  'bg-black/50',
  'bg-brand-blue-500', // Atom63 brand ramp
  'bg-surface-gray-light-3', // Atom63 neutral ramp
  'bg-success-500', // Atom63 status ramp
  'bg-white-10', // Atom63 alpha step
]
const ROLES = [
  'bg-background',
  'text-primary-foreground',
  'bg-success-subtle',
  'text-success-subtle-foreground',
  'bg-category-green',
  'text-on-media-foreground',
  'bg-media-stage/90',
  'media-muted',
  'bg-light',
  'bg-transparent',
  'text-current',
  'shadow-md',
  'blur-md',
]

/** Every file an entry stylesheet reaches through relative `@import`s. */
function importGraph(file, seen = new Set()) {
  if (seen.has(file)) return seen
  seen.add(file)
  const css = readFileSync(file, 'utf8').replaceAll(/\/\*[\s\S]*?\*\//g, '')
  for (const [, target] of css.matchAll(/@import\s+['"](\.[^'"]+)['"]/g)) {
    importGraph(path.resolve(path.dirname(file), target), seen)
  }
  return seen
}

describe('locked Tailwind theme', () => {
  it('maps every theme colour to a semantic role', () => {
    const colours = [...locked.design.theme.entries()].filter(([key]) => key.startsWith('--color-'))
    assert.ok(colours.length > 100, `only ${colours.length} colour keys: the roles did not load`)
    const primitive = colours
      .filter(([, { value }]) => !/^var\(--(a63-|surface-(light|dark)-1\))/.test(String(value)))
      .map(([key, { value }]) => `${key}: ${value}`)
    assert.deepEqual(primitive, [])
  })

  it('generates no primitive colour utility', () => {
    for (const candidate of PRIMITIVES) {
      assert.equal(generates(locked, candidate), false, candidate)
    }
  })

  it('keeps the semantic roles and the design system scales', () => {
    for (const candidate of ROLES) assert.equal(generates(locked, candidate), true, candidate)
  })

  it('does not load the Tailwind palette from the default entries', () => {
    const palette = path.join(packageRoot, 'src/tokens/foundation/palette.css')
    for (const entry of ['src/index.css', 'src/tailwind/index.css']) {
      assert.equal(importGraph(path.join(packageRoot, entry)).has(palette), false, entry)
    }
    assert.ok(importGraph(path.join(packageRoot, 'src/tailwind/open.css')).has(palette))
  })
})

describe('open Tailwind entry', () => {
  it('restores the primitive utilities and keeps the roles', () => {
    for (const candidate of [...PRIMITIVES, ...ROLES]) {
      assert.equal(generates(open, candidate), true, candidate)
    }
  })

  it("restores every one of Tailwind's default colours, with Tailwind's values", () => {
    const restored = colourKeys(open)
    const defaults = colourKeys(tailwindDefault)
    assert.ok(defaults.size > 250, `only ${defaults.size} default colours`)
    assert.deepEqual(
      [...defaults.keys()].filter(key => !restored.has(key)),
      []
    )
    const palette = new Map(
      [
        ...readFileSync(
          path.join(packageRoot, 'src/tokens/foundation/palette.css'),
          'utf8'
        ).matchAll(/(--color-[\w-]+):\s*([^;]+);/g),
      ].map(([, key, value]) => [key, value])
    )
    for (const [key, value] of defaults) {
      if (!value.startsWith('oklch(')) continue // white and black: checked by name above
      assert.equal(restored.get(key), `var(${key})`, key)
      assert.equal(oklch(palette.get(key)), oklch(value), key)
    }
  })

  it('loses the primitives when the locked entry is imported after it', async () => {
    // Documents the rule in open.css: open replaces `@atom63/styles/tailwind`, never both.
    const both = await loadTailwind([
      '@atom63/styles',
      '@atom63/styles/tailwind/open',
      '@atom63/styles/tailwind',
    ])
    assert.equal(generates(both, 'bg-red-500'), false)
  })

  it('declares the palette the utilities read', () => {
    const css = open.compiler.build(['bg-red-500'])
    assert.match(css, /\.bg-red-500 \{\s*background-color: var\(--color-red-500\)/)
    assert.match(css, /--color-red-500: oklch\(0\.637 0\.237 25\.331\)/)
  })
})

describe('lint on a removed class', () => {
  it('still points each palette hue at its category token', () => {
    const { nearestPublic } = JSON.parse(
      readFileSync(path.join(packageRoot, '../eslint-plugin/generated/rule-data.json'), 'utf8')
    )
    assert.equal(nearestPublic['--color-red-500'], '--a63-category-red')
    // The 21 palette hues behind a category token, and the warning ramp behind amber.
    const hues = Object.entries(nearestPublic).filter(
      ([from, to]) => /^--color-[a-z]+-500$/.test(from) && /^--a63-category-[a-z]+$/.test(to)
    )
    assert.equal(hues.length, 22, hues.map(([from, to]) => `${from} -> ${to}`).join(', '))
  })

  it('reports palette and status-ramp utilities', () => {
    const manifest = JSON.parse(
      readFileSync(path.join(packageRoot, 'generated/atom63.tokens.json'), 'utf8')
    )
    const tiers = tokenTiers(manifest.entries, manifest.publicTier)
    const found = scanSource(`<div className="bg-red-500 text-white bg-success-500" />`, { tiers })
    assert.deepEqual(
      found.map(({ rule, match }) => `${rule} ${match}`),
      ['raw-color bg-red-500', 'raw-color text-white', 'internal-primitive bg-success-500']
    )
  })
})
