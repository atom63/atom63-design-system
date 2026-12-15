import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { fromOklch, inSrgb } from '../lib/color.mjs'
import { hex, p3, themeTables } from './theme-values.mjs'
import { readThemes } from './themes.mjs'

const tables = themeTables()
const tier = JSON.parse(
  readFileSync(new URL('../../styles/src/tokens/public-tier.json', import.meta.url), 'utf8')
)
const publicNames = tier.groups.flatMap(group => Object.keys(group.tokens))

test('hex clips to sRGB and adds alpha only when translucent', () => {
  assert.equal(hex(fromOklch(1, 0, null)), '#ffffff')
  assert.equal(hex(fromOklch(0, 0, null, 0.5)), '#00000080')
  assert.equal(hex(fromOklch(0.7, 0.4, 30)).length, 7)
})

test('every theme accounts for every public token in both modes', () => {
  // One table per theme folder, and one for a scope that names no theme.
  assert.deepEqual(
    tables.map(t => t.theme).sort(),
    ['default', ...readThemes().themes.map(theme => theme.id)].sort()
  )
  for (const table of tables)
    for (const mode of ['light', 'dark'])
      for (const name of publicNames)
        assert.ok(
          name in table.modes[mode] || name in table.unevaluable,
          `${table.theme} ${mode}: ${name} has neither a value nor a reason`
        )
})

test('the modern theme resolves the values a native app copies', () => {
  const modern = tables.find(t => t.theme === 'modern')
  assert.equal(modern.modes.light['--a63-surface-page'].hex, '#f9f9f9')
  assert.equal(modern.modes.dark['--a63-surface-page'].hex, '#111111')
  assert.equal(modern.modes.light['--a63-spacing-item'], '8px')
  assert.match(modern.modes.light['--a63-motion-ease-standard'], /^cubic-bezier\(/)
  // Another brand lists only what it changes: the brand ramp, never the page.
  assert.ok('--a63-brand-500' in modern.brands.orange.light)
  assert.ok(!('--a63-surface-page' in modern.brands.orange.light))
})

test('Display P3 keeps what the sRGB hex clips', () => {
  // A vivid P3-only green: outside sRGB, so hex clips it and the entry says so.
  const vivid = fromOklch(0.85, 0.3, 145)
  assert.equal(inSrgb(vivid), false)
  assert.match(p3(vivid), /^color\(display-p3 [\d.]+ [\d.]+ [\d.]+\)$/)
  // White is the same in both spaces.
  assert.equal(p3(fromOklch(1, 0, null)), 'color(display-p3 1 1 1)')
  const flagged = tables.flatMap(t =>
    Object.values(t.modes.light).filter(v => typeof v === 'object' && v.srgbClipped)
  )
  for (const value of flagged) assert.ok(value.p3.startsWith('color(display-p3'))
})
