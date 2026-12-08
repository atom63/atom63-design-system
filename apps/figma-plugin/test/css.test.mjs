import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  evalAs,
  matchSelectorList,
  rootState,
  substitute,
  toRgba,
  Unevaluable,
} from '../src/css.mjs'

const rgb255 = text => {
  const c = toRgba(evalAs('COLOR', text))
  return [c.r, c.g, c.b].map(v => Math.round(v * 255)).concat(Math.round(c.a * 1000) / 1000)
}

// Expected values are Chromium's for the same CSS (its computed color, checked once by hand; see README).
test('colors: rgba, hex, oklch and keywords', () => {
  assert.deepEqual(rgb255('rgba(255, 0, 0, 1)'), [255, 0, 0, 1])
  assert.deepEqual(rgb255('#0066ff'), [0, 102, 255, 1])
  assert.deepEqual(rgb255('oklch(0.627955 0.257683 29.2339)'), [255, 0, 0, 1])
  assert.deepEqual(rgb255('oklch(1 0 0)'), [255, 255, 255, 1])
  assert.deepEqual(rgb255('transparent'), [0, 0, 0, 0])
})

test('color-mix: premultiplied alpha, missing hues and percentages under 100%', () => {
  assert.deepEqual(rgb255('color-mix(in oklab, #0066ff 14%, transparent)'), [0, 102, 255, 0.14])
  assert.deepEqual(rgb255('color-mix(in oklch, #0066ff 30%, transparent)'), [0, 102, 255, 0.3])
  assert.deepEqual(
    rgb255('color-mix(in oklab, white calc(100% - 0%), black 0%)'),
    [255, 255, 255, 1]
  )
  assert.deepEqual(rgb255('color-mix(in oklab, white, black)'), [99, 99, 99, 1])
  assert.deepEqual(rgb255('color-mix(in oklch, black 40%, transparent)'), [0, 0, 0, 0.4])
  // 82% + 8% = 90%: weights normalize and alpha scales by 0.9.
  assert.deepEqual(
    rgb255('color-mix(in oklch, rgba(255, 0, 0, 1) 82%, white 8%)'),
    [255, 60, 46, 0.9]
  )
})

test('relative colors with calc, clamp, min, max and round', () => {
  // The status foreground rule: near-white on a dark fill.
  assert.deepEqual(
    rgb255('oklch(from #0066ff clamp(0.15, (0.57 - l) * 1000, 0.985) calc(c * 0.06) h)').slice(
      0,
      1
    ),
    [245]
  )
  assert.deepEqual(rgb255('oklch(from #ffffff min(l, 0.32) c h / 0.8)'), [51, 51, 51, 0.8])
  assert.deepEqual(
    rgb255('oklab(from #ffffff calc(l - 0.025 + 0.05 * clamp(0, round(up, 0.96 - l, 1), 1)) a b)'),
    [247, 247, 247, 1]
  )
})

test('numbers: lengths in px, durations in seconds, easings, font stacks', () => {
  assert.equal(evalAs('FLOAT', 'calc(10px * 0.8 * 1)').v, 8)
  assert.equal(evalAs('FLOAT', '2.5rem').v, 40)
  assert.equal(evalAs('TIMING', '250ms').v, 0.25)
  assert.deepEqual(
    evalAs('EASING', 'cubic-bezier(0.63, 0.05, 0.01, 0.99)').v,
    [0.63, 0.05, 0.01, 0.99]
  )
  assert.equal(evalAs('STRING', "'Geist Variable', ui-sans-serif, system-ui").v, 'Geist')
  assert.throws(() => evalAs('FLOAT', 'calc(1.5rem + 3.4vw)'), Unevaluable)
  assert.throws(() => evalAs('COLOR', 'linear-gradient(red, blue)'), Unevaluable)
})

test('var() substitution: fallbacks, initial and cycles', () => {
  const values = { a: 'var(--b)', b: '4px', c: 'initial', loop: 'var(--loop)' }
  const lookup = name => values[name]
  assert.equal(substitute('calc(var(--a) * 2)', lookup), 'calc(4px * 2)')
  assert.equal(substitute('var(--missing, var(--b))', lookup), '4px')
  assert.equal(substitute('var(--c, 1)', lookup), '1')
  assert.throws(() => substitute('var(--loop)', lookup), Unevaluable)
})

test('selectors match the root element by class, attribute, :root and :is()', () => {
  const dark = rootState({ classes: ['dark'], attrs: { 'data-a63-mode': 'dark' } })
  assert.ok(matchSelectorList(":is(.dark, [data-a63-mode='dark'])", dark) >= 0)
  assert.ok(matchSelectorList(":root,\n.light,\n[data-a63-mode='light']", dark) >= 0)
  assert.equal(matchSelectorList("[data-a63-mode='light']", dark), -1)
  assert.equal(matchSelectorList('[data-a63-brand] .x', dark), -1)
  assert.ok(
    matchSelectorList(
      "[data-a63-theme='modern']:is(.dark, [data-a63-mode='dark'])",
      rootState({ attrs: { 'data-a63-theme': 'modern', 'data-a63-mode': 'dark' } })
    ) > matchSelectorList(':root', dark)
  )
})
