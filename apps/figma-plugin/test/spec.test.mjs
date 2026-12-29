import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { createCascade, evalAs, resolverFor, rootState, toRgba, Unevaluable } from '../src/css.mjs'
import { buildSpecReport, cssName, resolveSpecValue } from '../src/spec.mjs'
import { sources } from '../src/sources.mjs'
import { readGeneratedCss, stylesRoot } from './generated-css.mjs'
import { readThemes } from '../../../packages/design/scripts/themes.mjs'
import { keyOfSource } from '../../../packages/design/scripts/token-sources.mjs'

// One theme mode per theme folder, by id.
const themeIds = readThemes()
  .themes.map(theme => theme.id)
  .sort()

const { spec, skipped } = buildSpecReport()
const generated = readGeneratedCss()
const variables = spec.collections.flatMap(c => c.variables.map(v => [c, v]))
const isStep = v => v.name.startsWith('look/')
const tokens = variables.filter(([, v]) => !isStep(v))
const byCss = new Map(variables.map(([c, v]) => [v.css, [c, v]]))

test('the bundled source list is every DTCG source the CSS build reads, in its order', () => {
  const tokenSources = path.join(stylesRoot, '../design/tokens')
  const keys = readdirSync(tokenSources, { recursive: true })
    .map(file => keyOfSource(String(file).split(path.sep).join('/')))
    .filter(key => key && /\.(tokens|resolver)\.json$/.test(key))
  const find = group => keys.filter(key => key.startsWith(`${group}/`)).sort()
  assert.deepEqual(
    sources.map(([file]) => file),
    ['tokens', 'contracts', 'themes'].flatMap(find)
  )
})

test('the spec has the D3 collections, with the default mode first', () => {
  assert.deepEqual(
    spec.collections.map(c => [c.name, c.modes]),
    [
      ['primitives', ['Value']],
      ['brand', ['blue', 'orange', 'green', 'pink', 'violet', 'rose']],
      ['theme', ['default', ...themeIds]],
      ['semantics', ['Light', 'Dark']],
      ['density', ['comfortable', 'compact']],
      ['radius', ['theme', 'none', 'subtle', 'default', 'round']],
      ['typography', ['xs', 'sm', 'md']],
      ['motion', ['Value']],
    ]
  )
})

test('the look steps live only in the theme and brand collections, hidden from pickers', () => {
  const steps = variables.filter(([, v]) => isStep(v))
  assert.ok(steps.length > 0)
  for (const [collection, v] of steps) {
    assert.ok(['theme', 'brand'].includes(collection.name), v.name)
    assert.deepEqual(v.scopes, [], v.name)
  }
  assert.ok(
    spec.collections.find(c => c.name === 'theme').variables.every(isStep),
    'the theme collection holds no tokens of its own'
  )
})

test('every variable is a custom property the generated CSS defines', () => {
  const missing = tokens.map(([, v]) => v.css).filter(css => !generated.declared.has(css))
  assert.deepEqual(missing, [])
})

test('cssName(name) is the variable’s CSS name', () => {
  for (const [, v] of variables) assert.equal(cssName(v.name), v.css, v.name)
})

test('CSS names are unique and Figma names use only [\\w/-]', () => {
  assert.equal(byCss.size, variables.length)
  for (const [, v] of variables) assert.match(v.name, /^[\w/-]+$/)
})

test('every variable has a value for each mode of its collection', () => {
  for (const [c, v] of variables) assert.deepEqual(Object.keys(v.values), c.modes, v.name)
})

test('primitives carry the color names, and none of the old b1–b6 / n1–n6 names', () => {
  const names = variables.map(([, v]) => v.name)
  for (const brand of ['blue', 'orange', 'green', 'pink', 'violet', 'rose'])
    assert.ok(names.includes(`color/brand/${brand}/500`), brand)
  for (const surface of ['gray', 'mauve', 'slate', 'sage', 'olive', 'sand']) {
    assert.ok(names.includes(`color/surface/${surface}/light/9`), surface)
    assert.ok(names.includes(`color/surface/${surface}/dark/9`), surface)
  }
  assert.deepEqual(
    names.filter(name => /(^|\/)[bn][1-6](\/|$)/.test(name)),
    []
  )
})

test('aliases point at spec variables of the same type', () => {
  for (const [, v] of variables) {
    for (const value of Object.values(v.values)) {
      if (!('alias' in value)) continue
      const target = byCss.get(value.alias)
      assert.ok(target, `${v.name} → ${value.alias}`)
      assert.equal(target[1].type, v.type, `${v.name} → ${value.alias}`)
    }
  }
})

/**
 * What each mode is in CSS: the root element's classes, attributes (packages/ui-foundation/src/axes.ts)
 * and the media queries that hold. Written out here rather than read from the adapter, so a
 * wrong mode map fails the comparison below.
 */
const STATES = {
  primitives: { Value: {} },
  brand: Object.fromEntries(
    ['blue', 'orange', 'green', 'pink', 'violet', 'rose'].map(b => [
      b,
      { attrs: { 'data-a63-brand': b } },
    ])
  ),
  semantics: {
    Light: { attrs: { 'data-a63-mode': 'light' } },
    Dark: { attrs: { 'data-a63-mode': 'dark' } },
  },
  density: {
    comfortable: { attrs: { 'data-a63-density': 'comfortable' } },
    compact: { attrs: { 'data-a63-density': 'compact' } },
  },
  radius: Object.fromEntries(
    ['theme', 'none', 'subtle', 'default', 'round'].map(r => [
      r,
      { attrs: { 'data-a63-radius': r } },
    ])
  ),
  typography: {
    xs: {},
    sm: { media: ['(min-width: 40rem)'] },
    md: { media: ['(min-width: 40rem)', '(min-width: 48rem)'] },
  },
  motion: { Value: {} },
}
const THEME_STATES = Object.fromEntries(
  ['default', 'aqua', 'macos', 'modern', 'retro', 'terminal', 'windows'].map(t => [
    t,
    t === 'default' ? {} : { attrs: { 'data-a63-theme': t } },
  ])
)
const merge = (...states) => ({
  classes: states.flatMap(s => s.classes ?? []),
  attrs: Object.assign({}, ...states.map(s => s.attrs)),
  media: states.flatMap(s => s.media ?? []),
})

/**
 * Every token, in every mode of its collection and under every theme and brand, resolved the way
 * Figma resolves it (aliases across collections, each collection in the mode the frame picked,
 * a collection without that mode in its first mode), against the value the generated CSS gives
 * that custom property on a root element in that look's state.
 */
const cascade = createCascade(generated.rules, generated.layerOrder)
const resolvers = new Map()
const resolverOf = state => {
  const key = JSON.stringify(state)
  if (!resolvers.has(key)) resolvers.set(key, resolverFor(cascade(rootState(state))))
  return resolvers.get(key)
}
const unevaluable = new Set()
const mismatches = []
const BRANDS = Object.keys(STATES.brand)
for (const collection of spec.collections) {
  if (collection.name === 'theme') continue
  for (const mode of collection.modes)
    for (const theme of Object.keys(THEME_STATES))
      for (const brand of collection.name === 'brand' ? [mode] : BRANDS) {
        const R = resolverOf(
          merge(STATES[collection.name][mode], THEME_STATES[theme], STATES.brand[brand])
        )
        const modeOf = name =>
          name === collection.name
            ? mode
            : name === 'theme'
              ? theme
              : name === 'brand'
                ? brand
                : undefined
        for (const v of collection.variables) {
          if (isStep(v)) continue
          let expected
          try {
            expected = evalAs(v.type, R.text(v.css))
          } catch (error) {
            if (!(error instanceof Unevaluable)) throw error
            unevaluable.add(`${collection.name}/${mode} ${v.css}`)
            continue
          }
          const { value, opacity } = resolveSpecValue(spec.collections, v.css, modeOf)
          let same
          if ('color' in value) {
            const want = toRgba(expected)
            const got = { ...value.color, a: value.color.a * opacity }
            same = ['r', 'g', 'b', 'a'].every(k => Math.abs(got[k] - want[k]) <= 0.5 / 255)
          } else if ('easing' in value)
            same = value.easing.every((x, i) => Math.abs(x - expected.v[i]) <= 1e-4)
          else if ('string' in value) same = value.string === expected.v
          else same = Math.abs(value.number - expected.v) <= 1e-6
          if (!same)
            mismatches.push(
              `${collection.name}/${mode} ${theme}/${brand} ${v.css}: spec ${JSON.stringify(value)}, CSS ${R.text(v.css)}`
            )
        }
      }
}

test('every token resolves to the generated CSS value in every mode, theme and brand', () => {
  assert.deepEqual(mismatches, [])
})

test('only the display-hero size, which CSS clamps to the viewport width, has no CSS value to compare', () => {
  assert.deepEqual(
    [...unevaluable],
    [
      'typography/xs a63-type-display-hero-font-size',
      'typography/xs a63-type-display-hero-line-height',
      'typography/sm a63-type-display-hero-font-size',
      'typography/sm a63-type-display-hero-line-height',
      'typography/md a63-type-display-hero-font-size',
      'typography/md a63-type-display-hero-line-height',
    ]
  )
})

test.todo(
  'a63-type-display-hero-font-size follows the viewport (clamp(…, calc(1.5rem + 3.4vw), …)); Figma holds its 72px $value'
)

// em tracking has no Figma variable type; the text styles carry it as a percentage instead.
test('the tokens left out are the ones Figma cannot hold', () => {
  assert.deepEqual(
    skipped.map(s => s.name),
    [
      'a63-action-primary-text-shadow',
      'a63-gradient-brand',
      'a63-gradient-brand-subtle',
      'a63-gradient-scrim',
      'a63-gradient-brand-fade',
      'a63-avatar-radius',
      // Unset while the radius axis follows the theme, and a Figma variable needs a value in every mode.
      'a63-radius-choice',
      'a63-avatar-radius-choice',
      'a63-type-display-hero-letter-spacing',
      'a63-type-display-large-letter-spacing',
      'a63-type-display-letter-spacing',
      ...[
        'large-title',
        'title-1',
        'title-2',
        'title-3',
        'headline',
        'body',
        'prose',
        'callout',
        'subhead',
        'footnote',
        'caption-1',
        'caption-2',
      ].map(role => `a63-type-${role}-letter-spacing`),
      // Unset while the font axis follows the theme, and a Figma variable needs a value in every mode.
      'a63-font-choice',
    ]
  )
})

test('text style bindings point at spec variables of the right type, and the literals match them', () => {
  assert.ok(spec.textStyles.length > 0)
  for (const style of spec.textStyles) {
    const [, family] = byCss.get(style.bind.fontFamily)
    assert.equal(family.type, 'STRING')
    for (const field of ['fontSize', 'lineHeight']) {
      const [, variable] = byCss.get(style.bind[field])
      assert.equal(variable.type, 'FLOAT', `${style.name} ${field}`)
      assert.equal(resolveSpecValue(spec.collections, style.bind[field]).value.number, style[field])
    }
    assert.equal(
      resolveSpecValue(spec.collections, style.bind.fontFamily).value.string,
      style.family
    )
  }
})

test('effect styles are the light shadows, as layers', () => {
  assert.deepEqual(
    spec.effectStyles.map(s => s.name),
    ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'].map(size => `effect/shadow/${size}`)
  )
  for (const style of spec.effectStyles) assert.ok(generated.declared.has(style.css), style.css)
})

test('only the collections designers pick from give colors scopes', () => {
  const scoped = new Set(
    variables.filter(([, v]) => v.type === 'COLOR' && v.scopes.length > 0).map(([c]) => c.name)
  )
  assert.deepEqual([...scoped].sort(), ['brand', 'semantics'])
  for (const [c, v] of variables) {
    if (c.name === 'primitives') assert.deepEqual(v.scopes, [], v.name)
    if (v.type === 'TIMING' || v.type === 'EASING') assert.deepEqual(v.scopes, [], v.name)
  }
})

test('only primitives are hidden from publishing', () => {
  assert.deepEqual(
    spec.collections.filter(c => c.hiddenFromPublishing).map(c => c.name),
    ['primitives']
  )
})

test('durations are in seconds', () => {
  const timing = variables.filter(([, v]) => v.type === 'TIMING')
  assert.ok(timing.length > 0)
  assert.deepEqual(resolveSpecValue(spec.collections, 'duration-150').value, { number: 0.15 })
  assert.deepEqual(resolveSpecValue(spec.collections, 'a63-motion-duration-normal').value, {
    number: 0.25,
  })
  for (const [, v] of timing) {
    const { value } = resolveSpecValue(spec.collections, v.css)
    assert.ok(value.number >= 0 && value.number <= 5, `${v.css}: ${value.number}`)
  }
})

test('semantics alias the brand and primitive tiers rather than copying their values', () => {
  // A step of the default look: follow `look-…` aliases in the default theme and brand.
  const atDefault = (name, mode) => {
    let value = byCss.get(name)[1].values[mode]
    while ('alias' in value && value.alias.startsWith('look-')) {
      const step = byCss.get(value.alias)[1].values
      value = step.default ?? step.blue
    }
    return value
  }
  const both = name => ({ Light: atDefault(name, 'Light'), Dark: atDefault(name, 'Dark') })
  assert.deepEqual(both('a63-text-primary'), {
    Light: { alias: 'surface-light-12' },
    Dark: { alias: 'surface-dark-12' },
  })
  assert.deepEqual(both('a63-surface-page'), {
    Light: { alias: 'surface-light-2' },
    Dark: { alias: 'surface-dark-1' },
  })
  assert.deepEqual(both('a63-focus-ring'), {
    Light: { alias: 'a63-brand-600' },
    Dark: { alias: 'a63-brand-400' },
  })
  assert.deepEqual(byCss.get('a63-brand-500')[1].values.green, { alias: 'color-brand-green-500' })
})

test('a value that follows the theme and the brand together is lifted through both', () => {
  const values = name => byCss.get(name)[1].values
  assert.deepEqual(values('a63-text-primary').Light, { alias: 'look-a63-text-primary-Light' })
  assert.deepEqual(values('look-a63-text-primary-Light').terminal, {
    alias: 'look-a63-text-primary-Light-terminal',
  })
  assert.deepEqual(Object.keys(values('look-a63-text-primary-Light-terminal')), [
    'blue',
    'orange',
    'green',
    'pink',
    'violet',
    'rose',
  ])
})

test('every derived token resolves to its value in packages/design/generated/derivations.json, in all sixty looks', () => {
  const table = JSON.parse(
    readFileSync(new URL('../../../packages/design/generated/derivations.json', import.meta.url))
  )
  const wrong = []
  let compared = 0
  for (const [css, { values }] of Object.entries(table.tokens)) {
    const found = byCss.get(css)
    if (!found) continue
    const [collection, v] = found
    table.looks.forEach((look, i) => {
      const [theme, brand, mode] = look.split('/')
      const text = Array.isArray(values) ? values[i] : values
      if (text === null) return
      let expected
      try {
        expected = evalAs(v.type, text)
      } catch (error) {
        if (!(error instanceof Unevaluable)) throw error
        return
      }
      const modeOf = name =>
        name === 'semantics'
          ? mode === 'light'
            ? 'Light'
            : 'Dark'
          : name === 'theme'
            ? theme
            : name === 'brand'
              ? brand
              : undefined
      const { value, opacity } = resolveSpecValue(spec.collections, css, modeOf)
      compared++
      const same =
        'color' in value
          ? (() => {
              const want = toRgba(expected)
              const got = { ...value.color, a: value.color.a * opacity }
              return ['r', 'g', 'b', 'a'].every(k => Math.abs(got[k] - want[k]) <= 0.5 / 255)
            })()
          : 'string' in value
            ? value.string === expected.v
            : Math.abs(value.number - expected.v) <= 1e-6
      if (!same) wrong.push(`${look} ${css}: spec ${JSON.stringify(value)}, derivations ${text}`)
    })
  }
  assert.ok(compared > 1000, `compared ${compared}`)
  assert.deepEqual(wrong, [])
})
