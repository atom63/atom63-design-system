import assert from 'node:assert/strict'
import { test } from 'node:test'

import { toRgba } from '../lib/color.mjs'
import { evaluate, format, literal, Unevaluable } from '../lib/evaluate.mjs'
import { parse } from '../lib/expression.mjs'

const tokens = {
  'brand.500': literal('color', { colorSpace: 'srgb', components: [0, 0.4, 1] }),
  'space.unit': literal('dimension', { value: 0.25, unit: 'rem' }),
  'motion.fast': literal('duration', { value: 0.15, unit: 's' }),
}
const scope = {
  ref: path => {
    if (!(path in tokens)) throw new Unevaluable(`${path} is not set`)
    return tokens[path]
  },
  variable: name => (name === '--a63-tint' ? literal('number', 0.5) : undefined),
  self: () => literal('dimension', { value: 2, unit: 'px' }),
}
const run = css => evaluate(parse(css), scope)
const rgb255 = css => {
  const c = toRgba(run(css))
  return [c.r, c.g, c.b].map(v => Math.round(v * 255)).concat(Math.round(c.a * 1000) / 1000)
}

// Expected colours are Chromium's for the same CSS (the Figma plugin's css.test.mjs holds the
// same cases for its CSS-text evaluator; both share lib/color.mjs).
test('colours: color-mix with premultiplied alpha and weights under 100%', () => {
  assert.deepEqual(rgb255('color-mix(in oklab, white, black)'), [99, 99, 99, 1])
  assert.deepEqual(rgb255('color-mix(in oklab, {brand.500} 14%, transparent)'), [0, 102, 255, 0.14])
  assert.deepEqual(rgb255('color-mix(in oklch, rgb(255 0 0) 82%, white 8%)'), [255, 60, 46, 0.9])
})

test('colours: relative colours read the origin channels', () => {
  assert.deepEqual(rgb255('oklch(from #ffffff min(l, 0.32) c h / 0.8)'), [51, 51, 51, 0.8])
  assert.deepEqual(
    rgb255('oklch(from {brand.500} clamp(0.15, (0.57 - l) * 1000, 0.985) calc(c * 0.06) h)')[0],
    245
  )
})

test('numbers: units normalise, math functions and rounding', () => {
  assert.equal(format(run('calc({space.unit} * 4)')), '16px')
  assert.equal(format(run('{motion.fast}')), '150ms')
  assert.equal(format(run('round(up, 13px, 4px)')), '16px')
  assert.equal(format(run('clamp(4px, {$value} * 3, 8px)')), '6px')
  assert.equal(format(run('calc(var(--a63-tint) * 100%)')), '50%')
  assert.equal(format(run('var(--a63-unset, 3px)')), '3px')
})

test('what needs a viewport, a filter list or a keyword list is unevaluable', () => {
  for (const css of [
    'calc(1vw + 2px)',
    'saturate(1.6) blur(20px)',
    'normal, multiply',
    'calc(1px + 1%)',
    '{missing.token}',
    '0 1em 2px {brand.500}',
  ])
    assert.throws(() => run(css), Unevaluable, css)
})

test('gradients: stops resolve, the geometry stays as terms', () => {
  assert.equal(
    format(
      run(
        'radial-gradient(76% 58% at 50% -2%, color-mix(in oklch, white 46%, transparent) 0%, transparent 72%)'
      )
    ),
    'radial-gradient(76% 58% at 50% -2%, oklch(1 0 none / 0.46) 0%, oklch(0 0 none / 0) 72%)'
  )
  assert.equal(
    format(run('linear-gradient(to bottom, {brand.500}, transparent)')).split(', ')[0],
    'linear-gradient(to bottom'
  )
  assert.throws(() => run('linear-gradient(to bottom, 4px, white)'), Unevaluable)
})

test('DTCG gradients and transforms: an empty list is none', () => {
  assert.equal(format(literal('gradient', [])), 'none')
  assert.equal(format(literal('transform', [])), 'none')
  const white = { colorSpace: 'srgb', components: [1, 1, 1], alpha: 0.5 }
  assert.equal(
    format(
      literal('gradient', [
        { color: white, position: 0 },
        { color: white, position: 0.5 },
      ])
    ),
    'linear-gradient(oklch(1 0 none / 0.5) 0%, oklch(1 0 none / 0.5) 50%)'
  )
  assert.equal(
    format(literal('transform', [{ translateY: { value: 1, unit: 'px' } }])),
    'translateY(1px)'
  )
  assert.equal(format(literal('transform', [{ scale: 0.97 }])), 'scale(0.97)')
})

test('DTCG font families: names in order, quoted where CSS quotes them', () => {
  assert.equal(
    format(literal('fontFamily', ['Geist Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'])),
    '"Geist Mono", ui-monospace, SFMono-Regular, monospace'
  )
  assert.equal(format(literal('fontFamily', 'Geist')), 'Geist')
  assert.throws(() => literal('fontFamily', []), Unevaluable)
})

test('shadows: layers in order, a missing blur or spread is 0px, none adds no layer', () => {
  assert.equal(format(run('0 1px 2px {brand.500}')), '0px 1px 2px 0px oklch(0.5635 0.2408 260.82)')
  assert.equal(
    format(
      run('inset 0 1px 0 color-mix(in oklch, white 60%, transparent), 0 12px 32px -8px black')
    ),
    'inset 0px 1px 0px 0px oklch(1 0 none / 0.6), 0px 12px 32px -8px oklch(0 0 none)'
  )
  assert.equal(
    format(run('var(--a63-unset, none), 0 1px 0 white')),
    '0px 1px 0px 0px oklch(1 0 none)'
  )
  const black = { colorSpace: 'srgb', components: [0, 0, 0], alpha: 0.3 }
  const px = value => ({ value, unit: 'px' })
  assert.equal(format(literal('shadow', [])), 'none')
  assert.equal(
    format(
      literal('shadow', [
        { color: black, offsetX: px(0), offsetY: px(12), blur: px(32), spread: px(-8) },
        { color: black, offsetX: px(0), offsetY: px(1), blur: px(0), spread: px(0), inset: true },
      ])
    ),
    '0px 12px 32px -8px oklch(0 0 none / 0.3), inset 0px 1px 0px 0px oklch(0 0 none / 0.3)'
  )
})

test('background layers: gradients stack front first', () => {
  assert.equal(
    format(
      run(
        'linear-gradient(180deg, white 0%, transparent 100%), linear-gradient(180deg, {brand.500}, white)'
      )
    ),
    'linear-gradient(180deg, oklch(1 0 none) 0%, oklch(0 0 none / 0) 100%), linear-gradient(180deg, oklch(0.5635 0.2408 260.82), oklch(1 0 none))'
  )
})

test('format writes oklch with a missing hue for greys', () => {
  assert.equal(format(run('white')), 'oklch(1 0 none)')
  assert.equal(
    format(run('color-mix(in oklab, {brand.500} 14%, transparent)')).endsWith('/ 0.14)'),
    true
  )
})
