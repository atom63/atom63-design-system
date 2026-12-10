import assert from 'node:assert/strict'
import { test } from 'node:test'

import { canonical, parse, print, references } from '../lib/expression.mjs'
import { derivationProblems } from './generate.mjs'

const roundTrips = [
  'calc({corner.radius} * 0.2 * {radius.multiplier})',
  'calc({$value} * var(--typography-scale, 1))',
  'var(--color-auto-50, {color.brand.blue.50})',
  'color-mix(in oklab, {surface.light.2} calc(100% - {a63.surface.tint}), {a63.brand.100} {a63.surface.tint})',
  'oklch(from {a63.action.primary} clamp(0.15, (0.57 - l) * 1000, 0.985) calc(c * 0.06) h)',
  'oklch(from {a63.x} min(l, 0.94) c h / calc(alpha * 0.8))',
  'oklab(from {a63.surface.muted} calc(l - 0.025 + 0.05 * clamp(0, round(up, 0.96 - l, 1), 1)) a b)',
  'linear-gradient(to bottom, {a63.brand.800}, {a63.brand.700} {a63.fade.zone}, {a63.surface.page})',
  'radial-gradient(60% 50% at 20% 0%, color-mix(in oklch, white 30%, transparent), transparent 70%)',
  '0px 1px 2px 0px rgb(0 0 0 / 0.05), inset 0 -1px 0 color-mix(in oklch, black 8%, transparent)',
  'saturate(1.8) blur({a63.blur.md})',
  'normal, {a63.font.feature}',
  '0 0 #0000',
]

test('every CSS form parses and prints back unchanged', () => {
  for (const source of roundTrips) {
    const tree = parse(source)
    assert.equal(print(tree), canonical(source), source)
    assert.deepEqual(parse(print(tree)), tree, source)
  }
})

test('the tree is typed, not CSS text', () => {
  assert.deepEqual(parse('color-mix(in oklch, {a63.category.red} 14%, transparent)'), {
    mix: {
      space: 'oklch',
      stops: [
        { color: { ref: 'a63.category.red' }, weight: { dim: [14, '%'] } },
        { color: { keyword: 'transparent' } },
      ],
    },
  })
  assert.deepEqual(parse('calc(1 - 2 * 3)'), {
    calc: { op: '-', args: [1, { op: '*', args: [2, 3] }] },
  })
  assert.equal(print(parse('calc((1 - 2) * 3)')), 'calc((1 - 2) * 3)')
})

test('inset prints first wherever the CSS put it', () => {
  assert.equal(print(parse('0 1px 0 white inset')), 'inset 0 1px 0 white')
})

test('references lists the tokens a tree reads, without its own value', () => {
  assert.deepEqual(
    references(parse('color-mix(in oklab, {a.b} calc(100% - {c.d}), {a.b} {$value})')),
    ['a.b', 'c.d']
  )
})

test('unsupported CSS fails loudly instead of passing through as text', () => {
  assert.throws(() => parse('hsl(10 20% 30%)'), /Unsupported function hsl/)
  assert.throws(() => parse('calc(1 + )'), SyntaxError)
})

test('every derivation in the token sources is a valid tree', () => {
  const { count, problems } = derivationProblems()
  assert.deepEqual(problems, [])
  assert.ok(count > 0)
})
