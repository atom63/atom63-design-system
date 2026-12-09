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

  it('declares the palette the utilities read', () => {
    const css = open.compiler.build(['bg-red-500'])
    assert.match(css, /\.bg-red-500 \{\s*background-color: var\(--color-red-500\)/)
    assert.match(css, /--color-red-500: oklch\(0\.637 0\.237 25\.331\)/)
  })
})

describe('lint on a removed class', () => {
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
