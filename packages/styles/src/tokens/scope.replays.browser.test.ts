// Replays of two fixes to nested scopes: each test is a case the fix made pass,
// and fails on the fix's parent. It compares the value the browser uses (a
// border-radius, a font-size, a colour) and the custom property itself on a nested
// element with the same on <html> carrying that element's effective settings; both
// must match. This file imports nothing
// but the styles and the manifest, so it runs on checkouts from before fast-check
// (scope.property.browser.test.ts holds the property).
import { afterEach, describe, expect, it } from 'vitest'

import manifest from '../../generated/atom63.tokens.json'
import '../index.css'
import { themeIds } from '../test/themes'

type Settings = Record<string, string>
type Case = { root: Settings; levels: Settings[]; classMode?: boolean }

const AXIS_ATTRIBUTES = [
  'data-a63-theme',
  'data-a63-mode',
  'data-a63-brand',
  'data-a63-surface',
  'data-a63-radius',
  'data-a63-type-scale',
]
const themes = themeIds
const modes = ['light', 'dark']
const radii = ['none', 'subtle', 'default', 'round']
const typeScales = ['compact', 'normal', 'comfortable', 'large']
const TOKENS = new Set(manifest.entries.map(entry => entry.cssVar))

function clearRoot() {
  const html = document.documentElement
  for (const attribute of AXIS_ATTRIBUTES) html.removeAttribute(attribute)
  html.classList.remove('light', 'dark')
  document.body.replaceChildren()
}

afterEach(clearRoot)

const setAll = (element: Element, settings: Settings) => {
  for (const [axis, value] of Object.entries(settings)) element.setAttribute(axis, value)
}

/** The property a token is painted through, so the browser computes a used value. */
const paintedAs = (token: string) =>
  /radius/.test(token)
    ? 'borderRadius'
    : /font-size/.test(token)
      ? 'fontSize'
      : /line-height/.test(token)
        ? 'lineHeight'
        : 'color'

/** A custom property keeps its declaration's whitespace, so the same value
 * declared in two rules can differ in line breaks and indentation only. */
const normalize = (value: string) =>
  value.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim()

/**
 * Each token on a probe inside `parent`: its used value and its whitespace-
 * normalised custom-property string, or '' when the token is unset.
 */
function used(parent: Element, tokens: readonly string[]) {
  const probe = document.createElement('div')
  parent.appendChild(probe)
  const values = new Map<string, string>()
  for (const token of tokens) {
    const property = paintedAs(token)
    probe.style.setProperty(
      property.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`),
      `var(${token})`
    )
    const raw = normalize(getComputedStyle(probe).getPropertyValue(token))
    values.set(token, raw === '' ? '' : `${getComputedStyle(probe)[property]} (${raw})`)
    probe.removeAttribute('style')
  }
  probe.remove()
  return values
}

const label = (settings: Settings) =>
  Object.entries(settings)
    .map(([axis, value]) => `${axis.replace(/^data-a63-/, '')}=${value}`)
    .join(' ')

/** Failures where the nested element differs from <html> with its effective settings. */
function mismatches({ root, levels, classMode = false }: Case, tokens: readonly string[]) {
  clearRoot()
  const html = document.documentElement
  const { 'data-a63-mode': rootMode, ...rest } = root
  setAll(html, rest)
  if (rootMode && classMode) html.classList.add(rootMode)
  else if (rootMode) html.setAttribute('data-a63-mode', rootMode)
  let parent: Element = document.body
  for (const level of levels) {
    const div = document.createElement('div')
    setAll(div, level)
    parent.appendChild(div)
    parent = div
  }
  const nested = used(parent, tokens)

  clearRoot()
  setAll(html, Object.assign({}, root, ...levels))
  const want = used(document.body, tokens)
  clearRoot()

  const name = [`html[${label(root)}]`, ...levels.map(level => `div[${label(level)}]`)].join(' > ')
  return tokens.flatMap(token => {
    const got = nested.get(token)
    const expected = want.get(token)
    if (got === '' || expected === '') return [`${name}: ${token} does not resolve`]
    return got === expected
      ? []
      : [`${name}${classMode ? ' (class mode)' : ''}: ${token} ${got}, want ${expected}`]
  })
}

function expectSameAsRoot(cases: Case[], tokens: readonly string[]) {
  for (const token of tokens) expect(TOKENS, token).toContain(token)
  const failures = cases.flatMap(c => mismatches(c, tokens))
  expect(failures, failures.join('\n')).toEqual([])
}

/* The roles #315 checked on nested brand-only and surface-only scopes, and #412 on
   mode-only and theme-only scopes. */
const scopedRoles = [
  '--a63-text-accent',
  '--a63-focus-ring',
  '--a63-selected-accent-background',
  '--a63-choice-card-checked-border',
  '--a63-choice-card-checked-background',
  '--a63-surface-page',
  '--a63-surface-panel',
  '--a63-surface-control',
  '--a63-text-primary',
  '--a63-text-secondary',
  '--a63-border-subtle',
  '--a63-border-input',
]

const radiusRamp = [
  '--radius',
  '--radius-2xs',
  '--radius-xs',
  '--radius-sm',
  '--radius-md',
  '--radius-lg',
  '--radius-xl',
  '--radius-2xl',
  '--radius-3xl',
  '--radius-4xl',
  '--radius-full',
]
const typeSteps = [...TOKENS].filter(token =>
  /^--typography-.+-(font-size|line-height)$/.test(token)
)

describe('replays #412 (fa6e1a94): radius, type scale and theme mode on nested scopes', () => {
  it('a nested radius scope recomputes the radius ramp', () => {
    expectSameAsRoot(
      radii.map(radius => ({ root: {}, levels: [{ 'data-a63-radius': radius }] })),
      radiusRamp
    )
  })

  it("a nested radius scope recomputes a themed root's control radius", () => {
    expectSameAsRoot(
      themes.flatMap(theme =>
        radii.map(radius => ({
          root: { 'data-a63-theme': theme },
          levels: [{ 'data-a63-radius': radius }],
        }))
      ),
      ['--a63-control-radius']
    )
  })

  it("a radius scope inside a theme container recomputes the theme's control radius", () => {
    expectSameAsRoot(
      themes.flatMap(theme =>
        radii.map(radius => ({
          root: {},
          levels: [{ 'data-a63-theme': theme }, { 'data-a63-radius': radius }],
        }))
      ),
      ['--a63-control-radius']
    )
  })

  it('a nested type-scale scope recomputes the type steps', () => {
    expect(typeSteps).toContain('--typography-base-font-size')
    expectSameAsRoot(
      typeScales.map(scale => ({ root: {}, levels: [{ 'data-a63-type-scale': scale }] })),
      typeSteps
    )
  })

  it('a mode-only scope inside a themed root resolves the theme mode roles', () => {
    expectSameAsRoot(
      themes.flatMap(theme =>
        modes.flatMap(rootMode =>
          modes.flatMap(mode =>
            [false, true].map(classMode => ({
              root: { 'data-a63-theme': theme, 'data-a63-mode': rootMode },
              levels: [{ 'data-a63-mode': mode }],
              classMode,
            }))
          )
        )
      ),
      scopedRoles
    )
  })

  it('a theme-only scope under a class-mode root resolves the theme mode roles', () => {
    expectSameAsRoot(
      themes.flatMap(theme =>
        modes.map(mode => ({
          root: { 'data-a63-mode': mode },
          levels: [{ 'data-a63-theme': theme }],
          classMode: true,
        }))
      ),
      scopedRoles
    )
  })
})

describe('replays #315 (a63a96a1): brand and surface roles on nested scopes', () => {
  for (const [axis, value] of [
    ['data-a63-brand', 'green'],
    ['data-a63-surface', 'slate'],
  ] as const) {
    it(`a ${axis.replace('data-a63-', '')}-only scope under every theme and mode`, () => {
      expectSameAsRoot(
        themes.flatMap(theme =>
          modes.flatMap(mode =>
            [false, true].map(classMode => ({
              root: { 'data-a63-theme': theme, 'data-a63-mode': mode },
              levels: [{ [axis]: value }],
              classMode,
            }))
          )
        ),
        scopedRoles
      )
    })
  }
})
