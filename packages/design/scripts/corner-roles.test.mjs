// Corners by role: surfaces that play one role share one corner, and a part
// takes the corner of the theme, not a fixed alias of the ramp.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'

const COMPONENTS = path.resolve(import.meta.dirname, '../components')
const read = name => JSON.parse(readFileSync(path.join(COMPONENTS, name, 'recipe.json'), 'utf8'))

/** The step a `var()` chain ends on when no theme sets the tokens before it. */
const lastFallback = value => (value.fallback ? lastFallback(value.fallback) : value.var)
const glassCard = read('card').rules.find(rule => rule.when.variant === 'glass')

/** The surfaces that open over the whole page and hold it. */
const DIALOGS = {
  Dialog: read('dialog').rules[0].slots.radius,
  AlertDialog: read('alert-dialog').rules[0].slots.radius,
  Command: read('command').rules[0].properties['border-radius'],
  'Card variant="glass"': glassCard.slots.radius,
}

test('every dialog falls back to one corner', () => {
  const steps = Object.fromEntries(
    Object.entries(DIALOGS).map(([name, radius]) => [name, lastFallback(radius)])
  )
  assert.deepEqual([...new Set(Object.values(steps))], ['--radius-xl'], JSON.stringify(steps))
})

test('a tray of choices takes the corner of the Card it sits beside', () => {
  const corner = name =>
    read(name).rules.flatMap(rule => rule.properties?.['border-radius'] ?? [])[0]
  for (const name of ['visual-choice-control', 'swatch-token-control'])
    assert.deepEqual(
      corner(name),
      { var: '--a63-surface-radius', fallback: { var: '--radius-xl' } },
      name
    )
})

test('no recipe reads --a63-radius-control, which themes do not set', () => {
  const found = readdirSync(COMPONENTS).filter(name => {
    try {
      return JSON.stringify(read(name)).includes('"--a63-radius-control"')
    } catch (error) {
      if (error.code === 'ENOENT') return false
      throw error
    }
  })
  assert.deepEqual(found, [], 'read --a63-control-radius instead')
})
