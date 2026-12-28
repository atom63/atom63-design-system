// Nested scopes resolve like the root: an element under any stack of scope
// attributes reads every token in the manifest exactly as <html> does when it
// carries that element's effective settings (the innermost value of each axis).
//
// The property runs on random stacks (fast-check, fixed seed, shrinking). Where it
// does not hold today, the shrunk counterexample is recorded in
// scope.property.baseline.json with the tokens it breaks, and shown as a
// `test.todo`. A recorded token is excused only in a stack with the exact shape of
// its counterexample, axis values included (see `matchesShape`); everywhere else it
// stays in the property. The baseline's entry count and hash are pinned below, and
// a guard fails once a recorded token resolves.
// The replays of #412 and #315 are in scope.replays.browser.test.ts.
import * as fc from 'fast-check'
import { afterEach, describe, expect, it } from 'vitest'

import manifest from '../../generated/atom63.tokens.json'
import '../index.css'
// The Tailwind palette is opt-in (`@atom63/styles/tailwind/open`); its tokens are in the manifest too.
import './foundation/palette.css'
import baseline from './scope.property.baseline.json'
import { themeIds } from '../test/themes'

/** Scope axes and their values: `personalizationAxes` in `@atom63/ui-foundation`
 * (without `system` mode, which the provider resolves to light or dark, and the
 * surface-tint scalar), plus form factor and window size. */
const AXES = {
  'data-a63-theme': themeIds,
  'data-a63-mode': ['light', 'dark'],
  'data-a63-brand': ['auto', 'blue', 'orange', 'green', 'pink', 'violet', 'rose'],
  'data-a63-surface': ['gray', 'mauve', 'slate', 'sage', 'olive', 'sand'],
  'data-a63-radius': ['theme', 'none', 'subtle', 'default', 'round'],
  'data-a63-type-scale': ['compact', 'normal', 'comfortable', 'large'],
  'data-a63-density': ['compact', 'comfortable'],
  'data-a63-design-language': ['web', 'ios'],
  'data-a63-input': ['touch', 'pointer', 'keyboard'],
  'data-a63-font': ['theme', 'sans', 'serif', 'mono', 'pixel'],
  'data-a63-os': ['macos', 'windows'],
  'data-a63-form-factor': ['phone'],
  'data-window-size': ['xs', 'sm', 'md', 'lg', 'xl'],
} as const
type Axis = keyof typeof AXES
type Settings = Partial<Record<Axis, string>>
type Pinned = { root: Settings; levels: Settings[]; tokens: string[] }
/**
 * The pinned counterexamples live only in the baseline file, so excusing a new
 * failure means changing that file in review. When the property fails, its shrunk
 * counterexample and tokens are what a new entry would record.
 */
const PINNED = baseline as Pinned[]
/** The baseline file, pinned: any change to it must change these in the same commit.
 * sha256 of the entries as `{root, levels, tokens (sorted)}` JSON lines, sorted. */
const BASELINE_ENTRIES = 0
const BASELINE_SHA256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'

const TOKENS = [...new Set(manifest.entries.map(entry => entry.cssVar))].sort()

/** Tokens declared on :root, which must resolve to something everywhere; space
 * toggles (`--a63-if-light`), declared empty on purpose, are left out. */
const SPACE_TOGGLES = new Set(manifest.entries.filter(e => e.value === '').map(e => e.cssVar))
const ROOT_DECLARED = new Set(
  manifest.entries
    .filter(entry => !SPACE_TOGGLES.has(entry.cssVar))
    .filter(entry =>
      (entry.scope ?? ':root').split(/,(?![^(]*\))/).some(s => s.trim().startsWith(':root'))
    )
    .map(entry => entry.cssVar)
)

/** Declared on :root only inside `@media (pointer: coarse)`, so unset everywhere
 * else; pinned as its own todo below rather than as a baseline entry. */
const UNRESOLVED_EVERYWHERE = ['--a63-control-min-target-xl']

function clearRoot() {
  const html = document.documentElement
  for (const axis of Object.keys(AXES)) html.removeAttribute(axis)
  html.classList.remove('light', 'dark')
  document.body.replaceChildren()
}

afterEach(clearRoot)

function setAll(element: Element, settings: Settings) {
  for (const [axis, value] of Object.entries(settings)) element.setAttribute(axis, value)
}

/** A custom property keeps its declaration's whitespace, so the same value
 * declared in two rules can differ in line breaks and indentation only. */
const normalize = (value: string) =>
  value
    .replace(/\s+/g, ' ')
    .replace(/\( /g, '(')
    .replace(/ ([),])/g, '$1')
    .trim()

function read(element: Element, tokens: readonly string[]) {
  const style = getComputedStyle(element)
  return new Map(tokens.map(token => [token, normalize(style.getPropertyValue(token))]))
}

/** What a length or a number comes to: a theme writes some sizes as a calc() over the environment's
 * numbers, which equals a plain value without reading like one. Undefined for anything else. */
function measured(value: string): string | undefined {
  const probe = document.createElement('div')
  document.body.appendChild(probe)
  probe.style.letterSpacing = value
  probe.style.scale = value
  const { letterSpacing, scale } = getComputedStyle(probe)
  const result = probe.style.letterSpacing
    ? `${Number.parseFloat(letterSpacing || '0').toFixed(2)}px`
    : probe.style.scale && Number(scale).toFixed(3)
  probe.remove()
  return result || undefined
}

/**
 * Stack the scopes: `rootSettings` on <html> (its mode as a class when
 * `classMode`), then each of `levels` on a div nested in the one before. Compare
 * the innermost div with <html> carrying the effective settings, and return the
 * tokens that differ as `token: nested want root`.
 */
function mismatches(
  rootSettings: Settings,
  levels: Settings[],
  tokens: readonly string[],
  classMode = false
) {
  clearRoot()
  const html = document.documentElement
  const { 'data-a63-mode': rootMode, ...rest } = rootSettings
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
  const nested = read(parent, tokens)

  const effective: Settings = Object.assign({}, rootSettings, ...levels)
  clearRoot()
  setAll(html, effective)
  const want = read(html, tokens)
  clearRoot()

  return tokens.flatMap(token => {
    const got = nested.get(token)
    const expected = want.get(token)
    if (got !== expected) {
      const size = measured(got ?? '')
      if (size !== undefined && size === measured(expected ?? '')) return []
      return [`${token}: ${got} want ${expected}`]
    }
    // Equal but empty: the token does not resolve on either side.
    if (got === '' && ROOT_DECLARED.has(token) && !UNRESOLVED_EVERYWHERE.includes(token)) {
      return [`${token}: does not resolve`]
    }
    return []
  })
}

const tokenOf = (failure: string) => failure.slice(0, failure.indexOf(':'))

const label = (settings: Settings) =>
  Object.entries(settings)
    .map(([axis, value]) => `${axis.replace(/^data-(a63-)?/, '')}=${value}`)
    .join(' ')
const describeCase = ({ root, levels }: { root: Settings; levels: Settings[] }) =>
  [`html[${label(root)}]`, ...levels.map(level => `div[${label(level)}]`)].join(' > ')

/**
 * Whether the stack `[root, ...levels]` has the exact shape of a pinned
 * counterexample: its elements map, in order, onto elements of the stack (html
 * onto any element, each nested div onto a nested div deeper than the one before),
 * and each mapped element carries every axis=value pair the counterexample's
 * element does. So `html[theme=aqua] > div[theme=modern]` excuses only Aqua >
 * Modern, never Aqua > Terminal. Trailing empty divs are dropped from the pattern:
 * the probe may sit at or below the last scope of the counterexample.
 */
function matchesShape(pinned: Pinned, root: Settings, levels: Settings[]): boolean {
  const pattern = [pinned.root, ...pinned.levels]
  while (pattern.length > 1 && Object.keys(pattern[pattern.length - 1]).length === 0) pattern.pop()
  const stack = [root, ...levels]
  const search = (i: number, from: number): boolean => {
    if (i === pattern.length) return true
    for (let j = i === 0 ? 0 : Math.max(from, 1); j < stack.length; j++) {
      const carries = (Object.entries(pattern[i]) as Array<[Axis, string]>).every(
        ([axis, value]) => stack[j][axis] === value
      )
      if (carries && search(i + 1, j + 1)) return true
    }
    return false
  }
  return search(0, 0)
}

/** Failures on this stack that no pinned counterexample of the same shape excuses. */
function unexcused(root: Settings, levels: Settings[], classMode: boolean) {
  const excused = new Set(
    PINNED.filter(pinned => matchesShape(pinned, root, levels)).flatMap(pinned => pinned.tokens)
  )
  return mismatches(root, levels, TOKENS, classMode).filter(f => !excused.has(tokenOf(f)))
}

const axisEntries = Object.entries(AXES) as Array<[Axis, readonly string[]]>
/** Any subset of the axes, each with one of its values. */
const anySettings = fc.record(
  Object.fromEntries(
    axisEntries.map(([axis, values]) => [axis, fc.constantFrom(...values)])
  ) as Record<Axis, fc.Arbitrary<string>>,
  { requiredKeys: [] }
) as fc.Arbitrary<Settings>
/** One axis alone, as a provider that passes a single prop stamps it. */
const oneAxis = fc
  .constantFrom(...axisEntries)
  .chain(([axis, values]) =>
    fc.constantFrom(...values).map(value => ({ [axis]: value }) as Settings)
  )
const settings = fc.oneof(anySettings, oneAxis, fc.constant({} as Settings))

describe('nested scopes resolve every manifest token like the root', () => {
  // A thousand nested scopes take 6 to 13 s on a CI runner, too close to the default 15 s limit.
  it('for any 1-4 levels of random scope settings', () => {
    fc.assert(
      fc.property(
        settings,
        fc.array(settings, { minLength: 1, maxLength: 4 }),
        fc.boolean(),
        (rootSettings, levels, classMode) => {
          const failures = unexcused(rootSettings, levels, classMode)
          expect(failures, failures.join('\n')).toEqual([])
        }
      ),
      {
        seed: 20261207,
        numRuns: 1000,
        examples: [
          // A themed root with a nested theme-only scope, and a radius scope in a theme container (#412).
          [{ 'data-a63-theme': 'aqua' }, [{ 'data-a63-theme': 'terminal' }], false],
          [{}, [{ 'data-a63-theme': 'aqua' }, { 'data-a63-radius': 'round' }], false],
        ],
      }
    )
  }, 60_000)

  it('generates a themed root with a nested theme-only scope', () => {
    const samples = fc.sample(
      fc.tuple(settings, fc.array(settings, { minLength: 1, maxLength: 4 })),
      { seed: 20261207, numRuns: 1000 }
    )
    const shaped = samples.filter(
      ([root, levels]) =>
        'data-a63-theme' in root &&
        levels.some(level => Object.keys(level).length === 1 && 'data-a63-theme' in level)
    )
    expect(shaped.length).toBeGreaterThan(0)
  })

  it('still fails every pinned counterexample (delete the tokens that pass)', () => {
    const fixed = PINNED.flatMap(entry => {
      const failing = new Set(mismatches(entry.root, entry.levels, entry.tokens).map(tokenOf))
      return entry.tokens
        .filter(token => !failing.has(token))
        .map(token => `${describeCase(entry)}: ${token}`)
    })
    expect(fixed, fixed.join('\n')).toEqual([])
  })

  it('has no baseline entry without a scope', () => {
    const empty = PINNED.filter(entry =>
      [entry.root, ...entry.levels].every(settings => Object.keys(settings).length === 0)
    )
    expect(empty.map(entry => entry.tokens.join(', '))).toEqual([])
  })

  it('matches the pinned baseline (update BASELINE_ENTRIES and BASELINE_SHA256 with it)', async () => {
    const canonical = PINNED.map(entry =>
      JSON.stringify({ root: entry.root, levels: entry.levels, tokens: [...entry.tokens].sort() })
    )
      .sort()
      .join('\n')
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical))
    const hex = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('')
    expect({ entries: PINNED.length, sha256: hex }).toEqual({
      entries: BASELINE_ENTRIES,
      sha256: BASELINE_SHA256,
    })
  })

  it.todo(`${UNRESOLVED_EVERYWHERE.join(', ')} does not resolve outside @media (pointer: coarse)`)

  // One todo per pinned counterexample; the baseline is empty, so there is none now.
  for (const entry of PINNED) {
    it.todo(`${describeCase(entry)} resolves ${entry.tokens.join(', ')} unlike the root`)
  }
})
