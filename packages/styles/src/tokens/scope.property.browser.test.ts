// Nested scopes resolve like the root: an element under any stack of scope
// attributes reads every token in the manifest exactly as <html> does when it
// carries that element's effective settings (the innermost value of each axis).
//
// The property runs on random stacks (fast-check, fixed seed, shrinking). Where it
// does not hold today, the shrunk counterexample is recorded in
// scope.property.baseline.json with the tokens it breaks, and shown as a
// `test.todo`. A recorded token is excused only in a stack of the same shape as its
// counterexample (see `matchesShape`); everywhere else it stays in the property. A
// guard fails once a recorded token resolves, so the baseline can only shrink.
// The replays of #412 and #315 are in scope.replays.browser.test.ts.
import * as fc from 'fast-check'
import { afterEach, describe, expect, it } from 'vitest'

import manifest from '../../generated/atom63.tokens.json'
import '../index.css'
import baseline from './scope.property.baseline.json'

/** Scope axes and their values: `personalizationAxes` in `@atom63/ui-foundation`
 * (without `system` mode, which the provider resolves to light or dark, and the
 * surface-tint scalar), plus form factor and window size. */
const AXES = {
  'data-a63-theme': ['modern', 'aqua', 'retro', 'terminal'],
  'data-a63-mode': ['light', 'dark'],
  'data-a63-brand': ['auto', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6'],
  'data-a63-surface': ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'],
  'data-a63-radius': ['none', 'subtle', 'default', 'round'],
  'data-a63-type-scale': ['compact', 'normal', 'comfortable', 'large'],
  'data-a63-density': ['compact', 'comfortable'],
  'data-a63-design-language': ['web', 'ios'],
  'data-a63-input': ['touch', 'pointer', 'keyboard'],
  'data-a63-font': ['sans', 'serif', 'mono', 'pixel'],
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
  value.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim()

function read(element: Element, tokens: readonly string[]) {
  const style = getComputedStyle(element)
  return new Map(tokens.map(token => [token, normalize(style.getPropertyValue(token))]))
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
    if (got !== expected) return [`${token}: ${got} want ${expected}`]
    // Equal but empty: the token does not resolve on either side.
    if (got === '' && ROOT_DECLARED.has(token)) return [`${token}: does not resolve`]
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
 * Whether the stack `[root, ...levels]` has the shape of a pinned counterexample:
 * its elements map, in order, onto elements of the stack (html onto any element,
 * each nested div onto a nested div deeper than the one before), each mapped
 * element sets at least the axes the counterexample's element sets, and an axis the
 * counterexample sets on two elements has two different values there. Values are
 * otherwise ignored, so `div[mode=dark]` also covers `div[mode=light]`. Trailing
 * empty divs are dropped from the pattern: the probe may sit at or below the last
 * scope of the counterexample.
 */
function matchesShape(pinned: Pinned, root: Settings, levels: Settings[]): boolean {
  const pattern = [pinned.root, ...pinned.levels]
  while (pattern.length > 1 && Object.keys(pattern[pattern.length - 1]).length === 0) pattern.pop()
  const stack = [root, ...levels]
  const search = (i: number, from: number, chosen: number[]): boolean => {
    if (i === pattern.length) {
      return pattern.every((element, a) =>
        pattern
          .slice(a + 1)
          .every((later, offset) =>
            (Object.keys(element) as Axis[])
              .filter(axis => axis in later)
              .every(axis => stack[chosen[a]][axis] !== stack[chosen[a + 1 + offset]][axis])
          )
      )
    }
    for (let j = i === 0 ? 0 : Math.max(from, 1); j < stack.length; j++) {
      if ((Object.keys(pattern[i]) as Axis[]).every(axis => axis in stack[j])) {
        if (search(i + 1, j + 1, [...chosen, j])) return true
      }
    }
    return false
  }
  return search(0, 0, [])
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
  })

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

  describe('pinned counterexamples', () => {
    for (const entry of PINNED) {
      it.todo(`${describeCase(entry)} resolves ${entry.tokens.join(', ')} unlike the root`)
    }
  })
})
