import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildSpec } from '../src/spec.mjs'
import { sync } from '../src/sync.mjs'
import { fakeFigma } from './fake-figma.mjs'

const clone = value => JSON.parse(JSON.stringify(value))

/** A small spec: two collections, an alias across them, a timing, an easing and both styles. */
function smallSpec() {
  return {
    collections: [
      {
        name: 'primitives',
        modes: ['Value'],
        hiddenFromPublishing: true,
        variables: [
          {
            name: 'color/blue/500',
            css: 'color-blue-500',
            type: 'COLOR',
            values: { Value: { color: { r: 0, g: 0.4, b: 1, a: 1 } } },
            scopes: [],
          },
          {
            name: 'color/gray/900',
            css: 'color-gray-900',
            type: 'COLOR',
            values: { Value: { color: { r: 0.1, g: 0.1, b: 0.1, a: 1 } } },
            scopes: [],
          },
          {
            name: 'duration/150',
            css: 'duration-150',
            type: 'TIMING',
            values: { Value: { number: 0.15 } },
            scopes: [],
          },
          {
            name: 'ease/out',
            css: 'ease-out',
            type: 'EASING',
            values: { Value: { easing: [0, 0, 0.58, 1] } },
            scopes: [],
          },
        ],
      },
      {
        name: 'semantics',
        modes: ['Light', 'Dark'],
        hiddenFromPublishing: false,
        variables: [
          {
            name: 'a63/text/primary',
            css: 'a63-text-primary',
            type: 'COLOR',
            values: {
              Light: { alias: 'color-gray-900' },
              Dark: { color: { r: 1, g: 1, b: 1, a: 1 } },
            },
            scopes: ['TEXT_FILL'],
            description: 'Body text, "primary" & <strong>',
          },
          {
            name: 'a63/size',
            css: 'a63-size',
            type: 'FLOAT',
            values: { Light: { number: 16 }, Dark: { number: 16 } },
            scopes: ['FONT_SIZE'],
          },
          {
            name: 'a63/font',
            css: 'a63-font',
            type: 'STRING',
            values: { Light: { string: 'Geist' }, Dark: { string: 'Geist' } },
            scopes: ['FONT_FAMILY'],
          },
        ],
      },
    ],
    effectStyles: [
      {
        name: 'effect/shadow/sm',
        css: 'effect-shadow-sm',
        shadows: [
          { x: 0, y: 1, blur: 2, spread: 0, color: { r: 0, g: 0, b: 0, a: 0.05 }, inset: false },
        ],
      },
    ],
    textStyles: [
      {
        name: 'a63/type/body',
        css: 'a63-type-body',
        family: 'Geist',
        weight: 400,
        fontSize: 16,
        lineHeight: 24,
        bind: { fontFamily: 'a63-font', fontSize: 'a63-size', lineHeight: 'a63-size' },
      },
    ],
  }
}

const statuses = report => [...new Set(report.changes.map(c => c.status))].sort()

test('a first run adds everything and a second run finds everything the same', async () => {
  const { figma } = fakeFigma()
  const spec = smallSpec()
  const first = await sync(spec, { dryRun: false }, figma)
  assert.deepEqual(statuses(first), ['add'])
  assert.deepEqual(first.warnings, [])
  const second = await sync(spec, { dryRun: false }, figma)
  assert.deepEqual(
    second.changes.filter(c => c.status !== 'same'),
    [],
    'nothing differs after a sync'
  )
})

test('a new collection renames Mode 1 instead of adding a mode', async () => {
  const { figma, collections } = fakeFigma()
  await sync(smallSpec(), { dryRun: false }, figma)
  assert.deepEqual(
    collections.map(c => [c.name, c.modes.map(m => m.name)]),
    [
      ['primitives', ['Value']],
      ['semantics', ['Light', 'Dark']],
    ]
  )
  assert.equal(collections[0].hiddenFromPublishing, true)
})

test('a sync writes aliases, code syntax and unescaped descriptions', async () => {
  const { figma, variables } = fakeFigma()
  await sync(smallSpec(), { dryRun: false }, figma)
  const primary = variables.find(v => v.name === 'a63/text/primary')
  const gray = variables.find(v => v.name === 'color/gray/900')
  assert.deepEqual(Object.values(primary.valuesByMode)[0], { type: 'VARIABLE_ALIAS', id: gray.id })
  assert.equal(primary.codeSyntax.WEB, 'var(--a63-text-primary)')
  assert.equal(primary.description, 'Body text, &quot;primary&quot; &amp; &lt;strong&gt;')
  const easing = variables.find(v => v.name === 'ease/out')
  assert.deepEqual(Object.values(easing.valuesByMode)[0], {
    type: 'CUSTOM_CUBIC_BEZIER',
    easingFunctionCubicBezier: { x1: 0, y1: 0, x2: 0.58, y2: 1 },
  })
})

test('one changed token is exactly one update', async () => {
  const { figma } = fakeFigma()
  const spec = smallSpec()
  await sync(spec, { dryRun: false }, figma)
  const changed = clone(spec)
  changed.collections[0].variables[0].values.Value.color.b = 0.8
  const report = await sync(changed, { dryRun: true }, figma)
  const different = report.changes.filter(c => c.status !== 'same')
  assert.equal(different.length, 1)
  assert.equal(different[0].status, 'update')
  assert.equal(different[0].name, 'color/blue/500')
  assert.match(different[0].detail, /Value: #0066ff → #0066cc/)
})

test('colors within half an 8-bit step count as the same', async () => {
  const { figma } = fakeFigma()
  const spec = smallSpec()
  await sync(spec, { dryRun: false }, figma)
  const nudged = clone(spec)
  nudged.collections[0].variables[0].values.Value.color.b = 1 - 0.4 / 255
  const report = await sync(nudged, { dryRun: true }, figma)
  assert.equal(report.counts.update, 0)
})

test('a type change is a conflict and is left alone', async () => {
  const { figma, variables } = fakeFigma()
  const spec = smallSpec()
  await sync(spec, { dryRun: false }, figma)
  const retyped = clone(spec)
  retyped.collections[1].variables[1] = {
    ...retyped.collections[1].variables[1],
    type: 'STRING',
    values: { Light: { string: '16' }, Dark: { string: '16' } },
  }
  retyped.textStyles = []
  const report = await sync(retyped, { dryRun: false }, figma)
  const conflicts = report.changes.filter(c => c.status === 'conflict')
  assert.deepEqual(
    conflicts.map(c => c.name),
    ['a63/size']
  )
  assert.equal(variables.find(v => v.name === 'a63/size').resolvedType, 'FLOAT')
})

test('an extra variable is reported, and removed only with prune', async () => {
  const { figma, variables } = fakeFigma()
  const spec = smallSpec()
  await sync(spec, { dryRun: false }, figma)
  const fewer = clone(spec)
  fewer.collections[0].variables = fewer.collections[0].variables.filter(
    v => v.name !== 'color/blue/500'
  )
  const kept = await sync(fewer, { dryRun: false }, figma)
  assert.deepEqual(
    kept.changes.filter(c => c.status === 'extra').map(c => c.name),
    ['color/blue/500']
  )
  assert.ok(variables.some(v => v.name === 'color/blue/500'))
  const dry = await sync(fewer, { dryRun: true, prune: true }, figma)
  assert.equal(dry.counts.extra, 1)
  assert.ok(
    variables.some(v => v.name === 'color/blue/500'),
    'a dry run never prunes'
  )
  await sync(fewer, { dryRun: false, prune: true }, figma)
  assert.ok(!variables.some(v => v.name === 'color/blue/500'))
})

test('a failed addMode is a warning, not a failure', async () => {
  const { figma, collections } = fakeFigma({ modeLimit: 1 })
  const report = await sync(smallSpec(), { dryRun: false }, figma)
  assert.equal(report.warnings.length, 1)
  assert.match(report.warnings[0], /Could not add mode "Dark" to semantics: .*paid Figma plan/)
  assert.deepEqual(
    collections[1].modes.map(m => m.name),
    ['Light']
  )
  const again = await sync(smallSpec(), { dryRun: true }, figma)
  assert.deepEqual(
    again.changes.filter(c => c.status !== 'same').map(c => `${c.status} ${c.name}`),
    ['add semantics / Dark']
  )
})

test('a dry run writes nothing and plans aliases to variables it would create', async () => {
  const { figma, state } = fakeFigma()
  const report = await sync(smallSpec(), { dryRun: true }, figma)
  assert.equal(state.writes, 0)
  assert.deepEqual(statuses(report), ['add'])
  assert.deepEqual(report.warnings, [])
  // Against an existing file too: change values, scopes and styles, still no writes.
  await sync(smallSpec(), { dryRun: false }, figma)
  const before = state.writes
  const changed = clone(smallSpec())
  changed.collections[1].variables[0].values.Dark = { alias: 'color-blue-500' }
  changed.collections[1].variables[1].scopes = ['GAP']
  changed.effectStyles[0].shadows[0].blur = 4
  changed.textStyles[0].fontSize = 18
  changed.collections.push({
    name: 'motion',
    modes: ['Value'],
    hiddenFromPublishing: false,
    variables: [],
  })
  const compare = await sync(changed, { dryRun: true, prune: true }, figma)
  assert.equal(state.writes, before)
  assert.ok(compare.counts.update >= 3)
})

test('a missing font skips text styles with a warning', async () => {
  const { figma, textStyles } = fakeFigma({ fonts: {} })
  const report = await sync(smallSpec(), { dryRun: false }, figma)
  assert.equal(textStyles.length, 0)
  assert.match(report.warnings.join('\n'), /font Geist has no style for weight 400/)
})

test('the real spec syncs, then compares all same', async () => {
  const { figma, state } = fakeFigma()
  const spec = buildSpec()
  const first = await sync(spec, { dryRun: false }, figma)
  assert.deepEqual(statuses(first), ['add'])
  assert.deepEqual(first.warnings, [])
  const writes = state.writes
  const second = await sync(spec, { dryRun: false }, figma)
  assert.deepEqual(
    second.changes.filter(c => c.status !== 'same'),
    []
  )
  assert.equal(state.writes, writes, 'a second sync writes nothing')
})

test('text styles find the family’s own name for a weight', async () => {
  const { figma, textStyles } = fakeFigma({ fonts: { Inter: ['Regular', 'Semi Bold'] } })
  const spec = smallSpec()
  spec.collections[1].variables[2].values = {
    Light: { string: 'Inter' },
    Dark: { string: 'Inter' },
  }
  spec.textStyles[0] = { ...spec.textStyles[0], family: 'Inter', weight: 600 }
  const report = await sync(spec, { dryRun: false }, figma)
  assert.deepEqual(report.warnings, [])
  assert.deepEqual(textStyles[0].fontName, { family: 'Inter', style: 'Semi Bold' })
})

test('a write Figma rejects is a warning and the sync goes on', async () => {
  const { figma, variables } = fakeFigma()
  const create = figma.variables.createVariable
  figma.variables.createVariable = (name, ...rest) => {
    if (name === 'color/gray/900') throw new Error('name conflicts with a group')
    return create(name, ...rest)
  }
  const report = await sync(smallSpec(), { dryRun: false }, figma)
  assert.match(report.warnings.join('\n'), /create color\/gray\/900: name conflicts with a group/)
  assert.match(report.warnings.join('\n'), /alias target color-gray-900 not found/)
  assert.ok(
    variables.some(v => v.name === 'a63/size'),
    'later variables are still written'
  )
})

test('aliases reach variables an earlier chunk created', async () => {
  const { figma } = fakeFigma()
  const spec = smallSpec()
  const first = { ...spec, collections: [spec.collections[0]], effectStyles: [], textStyles: [] }
  const second = { ...spec, collections: [spec.collections[1]] }
  await sync(first, { dryRun: false }, figma)
  const report = await sync(second, { dryRun: false }, figma)
  assert.deepEqual(report.warnings, [])
  const again = await sync(spec, { dryRun: true }, figma)
  assert.deepEqual(
    again.changes.filter(c => c.status !== 'same'),
    []
  )
})
