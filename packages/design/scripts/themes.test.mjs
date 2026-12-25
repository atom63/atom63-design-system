import assert from 'node:assert/strict'
import { test } from 'node:test'

import { deadBaseTokens, leverOf, readLevers, readThemes, signatureProblems } from './themes.mjs'

const levers = readLevers()
const meta = {
  levers: { depth: 'Shadows.', material: 'Gloss.' },
  defining: ['material'],
}

test('every shipped theme accounts for every token it sets', () => {
  const { themes, problems } = readThemes()
  assert.deepEqual(problems, [])
  for (const theme of themes) {
    assert.ok(theme.levers.length > 0, `${theme.id} turns no lever`)
    for (const { lever, tokens } of theme.levers) assert.ok(tokens > 0, `${theme.id} ${lever}`)
  }
})

test('a token set for the theme and again for both modes is dead', () => {
  const set = (...names) => ({
    sources: [{ a63: Object.fromEntries(names.map(name => [name, { $value: 0 }])) }],
  })
  const resolver = {
    sets: {
      base: set('both', 'dark-only', 'base-only'),
      l: set('both'),
      d: set('both', 'dark-only'),
    },
    $extensions: { 'io.atom63.css': { rescope: { base: 'base', light: 'l', dark: 'd' } } },
  }
  assert.deepEqual(deadBaseTokens(resolver), ['--a63-both'])
  assert.deepEqual(deadBaseTokens({ sets: resolver.sets }), [])
})

test('a token falls under the first lever that names it', () => {
  assert.equal(leverOf(levers, '--a63-control-gloss'), 'material')
  assert.equal(leverOf(levers, '--a63-control-shadow-active'), 'depth')
  assert.equal(leverOf(levers, '--a63-control-text-shadow'), 'type')
  assert.equal(leverOf(levers, '--a63-widget-rim-image'), 'material')
  assert.equal(leverOf(levers, '--a63-widget-rim-width'), 'edge')
  assert.equal(leverOf(levers, '--a63-menu-highlight-background'), 'paint')
  assert.equal(leverOf(levers, '--a63-control-focus-ring-width'), 'focus')
  assert.equal(leverOf(levers, '--a63-control-radius'), 'corner')
})

test('a signature matches the levers its tokens turn, no more and no fewer', () => {
  const ok = signatureProblems('t', meta, ['--a63-control-gloss', '--a63-field-shadow'], levers)
  assert.deepEqual(ok.problems, [])
  assert.deepEqual([...ok.turned.keys()].sort(), ['depth', 'material'])

  const missing = signatureProblems(
    't',
    meta,
    ['--a63-control-gloss', '--a63-control-radius', '--a63-field-shadow'],
    levers
  )
  assert.match(missing.problems.join('\n'), /turn the corner lever \(--a63-control-radius\)/)

  const idle = signatureProblems('t', meta, ['--a63-control-gloss'], levers)
  assert.match(
    idle.problems.join('\n'),
    /describes the depth lever, but none of its tokens turn it/
  )

  const unnamed = signatureProblems(
    't',
    meta,
    ['--a63-control-gloss', '--a63-field-shadow', '--a63-control-wobble'],
    levers
  )
  assert.match(unnamed.problems.join('\n'), /--a63-control-wobble falls under no lever/)

  const stray = signatureProblems(
    't',
    { ...meta, defining: ['corner'] },
    ['--a63-control-gloss', '--a63-field-shadow'],
    levers
  )
  assert.match(stray.problems.join('\n'), /defining lever "corner" is not one of its levers/)
})
