// Nested scopes resolve like the root: an element under any stack of scope
// attributes reads every token in the manifest exactly as <html> does when it
// carries that element's effective settings (the innermost value of each axis).
//
// The property runs on random stacks (fast-check, fixed seed, shrinking). Where it
// does not hold today, the shrunk counterexample is pinned below as a `test.todo`
// and its tokens are left out of the property; a guard fails once a pinned token
// resolves, so the list can only shrink. The replay tests at the end are the
// cases two fixes made pass: #412 (fa6e1a94) and #315 (a63a96a1).
import { afterEach, describe, expect, it } from 'vitest'

import manifest from '../../generated/atom63.tokens.json'
import '../index.css'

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

const TOKENS = [...new Set(manifest.entries.map(entry => entry.cssVar))].sort()

const themes = AXES['data-a63-theme']
const modes = AXES['data-a63-mode']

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

  return tokens
    .filter(token => nested.get(token) !== want.get(token))
    .map(token => `${token}: ${nested.get(token)} want ${want.get(token)}`)
}

const label = (settings: Settings) =>
  Object.entries(settings)
    .map(([axis, value]) => `${axis.replace(/^data-(a63-)?/, '')}=${value}`)
    .join(' ')
const describeCase = ({ root, levels }: Pinned) =>
  [`html[${label(root)}]`, ...levels.map(level => `div[${label(level)}]`)].join(' > ')

/*
 * Counterexamples on the current tokens, each shrunk by fast-check and found in
 * turn with the tokens of the ones before left out. A pinned token is excluded
 * from the property everywhere, not only in its own case. Fix one by declaring the
 * token where what it reads is declared (see scripts/lib/token-scope.mjs), then
 * delete it here.
 */
const PINNED: Pinned[] = [
  {
    root: {},
    levels: [{ 'data-a63-design-language': 'ios' }],
    tokens: [
      '--a63-action-control-press-transform',
      '--a63-choice-feedback-ease',
      '--a63-menu-item-font-size',
      '--a63-switch-thumb-size',
      '--a63-trigger-feedback-ease',
    ],
  },
  {
    root: {},
    levels: [{ 'data-a63-surface': 'n5' }],
    tokens: [
      '--a63-widget-background-color',
      '--a63-widget-border-color',
      '--a63-widget-foreground',
      '--a63-widget-rim-color',
    ],
  },
  {
    root: {},
    levels: [{ 'data-a63-mode': 'dark' }],
    tokens: [
      '--a63-control-focus-ring-color',
      '--a63-status-danger-foreground',
      '--a63-status-info-foreground',
      '--a63-status-success-foreground',
      '--a63-status-warning-foreground',
    ],
  },
  {
    root: {},
    levels: [{ 'data-a63-theme': 'modern' }],
    tokens: [
      '--a63-action-control-shadow',
      '--a63-action-control-shadow-active',
      '--a63-action-control-shadow-tint',
    ],
  },
  {
    root: { 'data-a63-form-factor': 'phone' },
    levels: [{ 'data-a63-design-language': 'ios' }],
    tokens: ['--a63-control-font-size-lg', '--a63-control-font-size-sm'],
  },
  {
    root: { 'data-a63-form-factor': 'phone' },
    levels: [{ 'data-a63-density': 'compact' }],
    tokens: ['--a63-switch-thumb-aspect'],
  },
  {
    root: { 'data-a63-type-scale': 'compact' },
    levels: [{ 'data-a63-type-scale': 'normal' }],
    tokens: [
      '--a63-control-font-size-md',
      '--a63-control-font-size-xl',
      '--a63-control-font-size-xs',
      '--a63-type-body-font-size',
      '--a63-type-body-line-height',
      '--a63-type-callout-font-size',
      '--a63-type-callout-line-height',
      '--a63-type-caption-1-font-size',
      '--a63-type-caption-1-line-height',
      '--a63-type-caption-2-font-size',
      '--a63-type-caption-2-line-height',
      '--a63-type-display-font-size',
      '--a63-type-display-hero-font-size',
      '--a63-type-display-hero-line-height',
      '--a63-type-display-large-font-size',
      '--a63-type-display-large-line-height',
      '--a63-type-display-line-height',
      '--a63-type-footnote-font-size',
      '--a63-type-footnote-line-height',
      '--a63-type-headline-font-size',
      '--a63-type-headline-line-height',
      '--a63-type-large-title-font-size',
      '--a63-type-large-title-line-height',
      '--a63-type-subhead-font-size',
      '--a63-type-subhead-line-height',
      '--a63-type-title-1-font-size',
      '--a63-type-title-1-line-height',
      '--a63-type-title-2-font-size',
      '--a63-type-title-2-line-height',
      '--a63-type-title-3-font-size',
      '--a63-type-title-3-line-height',
    ],
  },
  {
    root: { 'data-a63-theme': 'modern' },
    levels: [{ 'data-a63-surface': 'n5' }],
    tokens: [
      '--a63-segment-background',
      '--a63-segment-foreground',
      '--a63-segment-selected-background',
      '--a63-segment-selected-foreground',
      '--a63-segment-track-background',
      '--a63-segment-track-border',
      '--a63-widget-rim-image',
    ],
  },
  {
    root: { 'data-a63-theme': 'terminal' },
    levels: [{ 'data-a63-surface': 'n5' }],
    tokens: ['--a63-weather-border-color'],
  },
  {
    root: { 'data-a63-theme': 'terminal' },
    levels: [{ 'data-a63-theme': 'modern' }],
    tokens: [
      '--a63-action-control-radius',
      '--a63-action-control-shadow-flat',
      '--a63-action-control-text-shadow',
      '--a63-action-disabled-border',
      '--a63-action-neutral',
      '--a63-action-neutral-foreground',
      '--a63-border-control',
      '--a63-border-input',
      '--a63-border-subtle',
      '--a63-choice-box-shadow',
      '--a63-choice-box-shadow-checked',
      '--a63-control-font-family',
      '--a63-control-outline-background',
      '--a63-control-outline-hover-border',
      '--a63-control-radius',
      '--a63-control-text-shadow',
      '--a63-elevation-1',
      '--a63-elevation-2',
      '--a63-elevation-3',
      '--a63-elevation-4',
      '--a63-field-background',
      '--a63-gradient-brand-fade',
      '--a63-message-incoming-foreground',
      '--a63-overlay-drag-shadow',
      '--a63-overlay-shadow',
      '--a63-overlay-texture-blend',
      '--a63-overlay-texture-image',
      '--a63-selected-foreground',
      '--a63-selection-track-off',
      '--a63-surface-page',
      '--a63-surface-panel',
      '--a63-surface-raised-shadow',
      '--a63-surface-shadow',
      '--a63-surface-texture-blend',
      '--a63-surface-texture-image',
      '--a63-text-primary',
      '--a63-text-secondary',
      '--a63-text-tertiary',
      '--a63-toggle-on-background',
      '--a63-toggle-on-foreground',
      '--a63-toggle-radius',
      '--a63-track-shadow',
      '--a63-trigger-radius',
      '--a63-weather-background-color',
      '--a63-weather-background-image',
      '--a63-weather-divider-color',
      '--a63-weather-foreground',
      '--a63-weather-muted-foreground',
      '--a63-weather-text-shadow',
      '--a63-widget-background-blend',
      '--a63-widget-background-image',
      '--a63-widget-shadow',
      '--terminal-overlay-glow',
    ],
  },
  {
    root: { 'data-a63-theme': 'terminal' },
    levels: [{ 'data-a63-theme': 'modern', 'data-a63-mode': 'dark' }],
    tokens: [
      '--a63-control-outline-hover-background',
      '--a63-surface-control-hover',
      '--a63-surface-recessed',
      '--a63-surface-sidebar',
    ],
  },
  {
    root: {},
    levels: [{ 'data-a63-radius': 'none' }, { 'data-a63-density': 'compact' }],
    tokens: ['--a63-menu-gap', '--a63-menu-popup-padding'],
  },
  {
    root: {},
    levels: [{ 'data-a63-radius': 'none' }, { 'data-a63-radius': 'default' }],
    tokens: ['--a63-menu-item-radius'],
  },
  {
    root: {},
    levels: [{ 'data-a63-theme': 'modern' }, { 'data-a63-brand': 'b3' }],
    tokens: ['--a63-segment-primary-background', '--a63-segment-primary-foreground'],
  },
  {
    root: {},
    levels: [{ 'data-a63-theme': 'retro' }, {}],
    tokens: [
      '--a63-action-control-border-width',
      '--a63-action-control-focus-ring-width',
      '--a63-choice-border-width',
      '--a63-choice-focus-ring-width',
      '--a63-control-shadow-flat',
      '--a63-segment-border-width',
      '--a63-toggle-border-width',
      '--a63-trigger-border-width',
      '--a63-trigger-focus-ring-width',
      '--a63-widget-border-style',
    ],
  },
  {
    root: {},
    levels: [{ 'data-a63-theme': 'retro' }, { 'data-a63-theme': 'modern' }],
    tokens: [
      '--a63-control-border-width',
      '--a63-control-focus-ring-width',
      '--a63-marker-shadow',
      '--a63-overlay-border-style',
      '--a63-overlay-border-width',
      '--a63-surface-border-style',
      '--a63-surface-border-width',
      '--a63-widget-rim-border-color',
      '--a63-widget-rim-width',
      '--retro-bevel-drop',
      '--retro-bevel-drop-lg',
      '--retro-bevel-drop-md',
      '--retro-bevel-drop-soft',
    ],
  },
  {
    root: { 'data-window-size': 'xs' },
    levels: [{ 'data-a63-type-scale': 'compact', 'data-a63-form-factor': 'phone' }],
    tokens: [
      '--a63-control-font-size-secondary',
      '--typography-2xl-font-size',
      '--typography-2xl-line-height',
      '--typography-3xl-font-size',
      '--typography-3xl-line-height',
      '--typography-4xl-font-size',
      '--typography-4xl-line-height',
      '--typography-5xl-font-size',
      '--typography-5xl-line-height',
      '--typography-6xl-font-size',
      '--typography-6xl-line-height',
      '--typography-7xl-font-size',
      '--typography-7xl-line-height',
      '--typography-8xl-font-size',
      '--typography-8xl-line-height',
      '--typography-9xl-font-size',
      '--typography-9xl-line-height',
      '--typography-base-font-size',
      '--typography-base-line-height',
      '--typography-lg-font-size',
      '--typography-sm-font-size',
      '--typography-xl-font-size',
      '--typography-xl-line-height',
      '--typography-xs-font-size',
    ],
  },
  {
    root: {},
    levels: [{ 'data-a63-theme': 'aqua' }],
    tokens: [
      '--a63-action-control-gloss',
      '--a63-action-control-highlight',
      '--a63-widget-backdrop',
    ],
  },
  {
    root: {},
    levels: [{ 'data-a63-theme': 'terminal' }, { 'data-a63-brand': 'b3' }],
    tokens: [
      '--a63-control-shadow',
      '--a63-control-shadow-active',
      '--a63-field-shadow',
      '--a63-segment-primary-shadow',
      '--a63-segment-selected-shadow',
    ],
  },
  {
    root: {},
    levels: [{ 'data-a63-theme': 'terminal' }, { 'data-a63-theme': 'aqua' }],
    tokens: ['--a63-segment-hover-foreground'],
  },
  {
    root: {},
    levels: [
      { 'data-a63-theme': 'terminal' },
      { 'data-a63-theme': 'aqua', 'data-a63-surface': 'n1' },
    ],
    tokens: ['--a63-segment-gloss'],
  },
  {
    root: {},
    levels: [{ 'data-a63-theme': 'modern' }, { 'data-a63-theme': 'retro' }],
    tokens: ['--a63-control-shadow-tint'],
  },
  {
    root: {},
    levels: [{ 'data-a63-design-language': 'ios' }, { 'data-a63-design-language': 'web' }],
    tokens: [
      '--a63-control-feedback-ease',
      '--a63-control-font-weight',
      '--a63-control-height-lg',
      '--a63-control-height-md',
      '--a63-control-height-sm',
      '--a63-control-height-xl',
      '--a63-control-height-xs',
      '--a63-control-icon-size-lg',
      '--a63-control-icon-size-md',
      '--a63-control-icon-size-sm',
      '--a63-control-icon-size-xl',
      '--a63-control-icon-size-xs',
      '--a63-control-padding-inline-lg',
      '--a63-control-padding-inline-md',
      '--a63-control-padding-inline-sm',
      '--a63-control-padding-inline-xl',
      '--a63-control-padding-inline-xs',
      '--a63-control-press-transform',
      '--a63-row-padding-block-md',
      '--a63-row-padding-block-sm',
      '--a63-row-padding-block-xs',
    ],
  },
  {
    root: {},
    levels: [
      { 'data-window-size': 'lg' },
      { 'data-a63-type-scale': 'compact', 'data-window-size': 'xs' },
    ],
    tokens: ['--typography-lg-line-height'],
  },
  {
    root: {},
    levels: [{ 'data-a63-form-factor': 'phone' }, { 'data-a63-radius': 'none' }],
    tokens: ['--a63-inset-group-radius'],
  },
  {
    root: {},
    levels: [{ 'data-a63-theme': 'aqua' }, { 'data-a63-surface': 'n2' }],
    tokens: ['--a63-menu-popup-background'],
  },
  {
    root: {},
    levels: [{ 'data-a63-theme': 'aqua' }, { 'data-a63-mode': 'dark' }],
    tokens: ['--a63-menu-highlight-background', '--a63-segment-selected-gloss'],
  },
  {
    root: {},
    levels: [{ 'data-a63-theme': 'aqua' }, { 'data-a63-theme': 'modern' }],
    tokens: [
      '--a63-choice-indicator-gloss',
      '--a63-control-gloss',
      '--a63-control-highlight',
      '--a63-menu-popup-gloss',
      '--a63-overlay-backdrop',
      '--a63-overlay-gloss',
      '--a63-overlay-highlight',
      '--a63-overlay-highlight-opacity',
      '--a63-segment-disabled-opacity',
      '--a63-segment-track-gloss',
      '--a63-segment-track-shadow',
      '--a63-surface-backdrop',
      '--a63-surface-gloss',
      '--a63-surface-highlight',
      '--a63-surface-highlight-opacity',
      '--a63-widget-rim-backdrop',
      '--aqua-overlay-drop',
    ],
  },
]

const PINNED_TOKENS = new Set(PINNED.flatMap(entry => entry.tokens))
const PROPERTY_TOKENS = TOKENS.filter(token => !PINNED_TOKENS.has(token))

describe('nested scopes resolve every manifest token like the root', () => {
  it('for any 1-4 levels of random scope settings', async () => {
    // Imported here, not at the top, so the replay tests still run on a checkout
    // from before fast-check was a dependency.
    const fc = await import('fast-check')
    const settings = fc.record(
      Object.fromEntries(
        Object.entries(AXES).map(([axis, values]) => [axis, fc.constantFrom(...values)])
      ) as Record<Axis, fc.Arbitrary<string>>,
      { requiredKeys: [] }
    )
    fc.assert(
      fc.property(
        settings,
        fc.array(settings, { minLength: 1, maxLength: 4 }),
        fc.boolean(),
        (rootSettings, levels, classMode) => {
          const failures = mismatches(rootSettings, levels, PROPERTY_TOKENS, classMode)
          expect(failures, failures.join('\n')).toEqual([])
        }
      ),
      { seed: 20261207, numRuns: 1000 }
    )
  })

  it('still fails every pinned counterexample (delete the ones that pass)', () => {
    const fixed = PINNED.flatMap(entry => {
      const failing = new Set(
        mismatches(entry.root, entry.levels, entry.tokens).map(f => f.split(':')[0])
      )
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

function expectNoMismatches(cases: Array<[Settings, Settings[], boolean?]>, tokens: string[]) {
  const failures = cases.flatMap(([rootSettings, levels, classMode]) =>
    mismatches(rootSettings, levels, tokens, classMode).map(
      failure =>
        `${describeCase({ root: rootSettings, levels, tokens })}${classMode ? ' (class mode)' : ''} ${failure}`
    )
  )
  expect(failures, failures.join('\n')).toEqual([])
}

describe('replays #412 (fa6e1a94): radius, type scale and theme mode on nested scopes', () => {
  it('a nested radius scope recomputes the radius ramp', () => {
    const tokens = TOKENS.filter(token => /^--radius(-|$)/.test(token))
    expect(tokens).toContain('--radius-lg')
    expectNoMismatches(
      AXES['data-a63-radius'].map(radius => [{}, [{ 'data-a63-radius': radius }]]),
      tokens
    )
  })

  it("a nested radius scope recomputes a theme's control radius", () => {
    const cases = themes.flatMap(theme =>
      AXES['data-a63-radius'].map(
        radius =>
          [{ 'data-a63-theme': theme }, [{ 'data-a63-radius': radius }]] as [Settings, Settings[]]
      )
    )
    expectNoMismatches(cases, ['--a63-control-radius'])
  })

  it('a nested type-scale scope recomputes the type steps', () => {
    const tokens = TOKENS.filter(token => token.startsWith('--typography-'))
    expect(tokens).toContain('--typography-base-font-size')
    expectNoMismatches(
      AXES['data-a63-type-scale'].map(scale => [{}, [{ 'data-a63-type-scale': scale }]]),
      tokens
    )
  })

  it('a mode-only scope inside a themed root resolves the theme mode roles', () => {
    const cases = themes.flatMap(theme =>
      modes.flatMap(rootMode =>
        modes.flatMap(mode =>
          [false, true].map(
            classMode =>
              [
                { 'data-a63-theme': theme, 'data-a63-mode': rootMode },
                [{ 'data-a63-mode': mode }],
                classMode,
              ] as [Settings, Settings[], boolean]
          )
        )
      )
    )
    expectNoMismatches(cases, scopedRoles)
  })

  it('a theme-only scope under a class-mode root resolves the theme mode roles', () => {
    const cases = themes.flatMap(theme =>
      modes.map(
        mode =>
          [{ 'data-a63-mode': mode }, [{ 'data-a63-theme': theme }], true] as [
            Settings,
            Settings[],
            boolean,
          ]
      )
    )
    expectNoMismatches(cases, scopedRoles)
  })
})

describe('replays #315 (a63a96a1): brand and surface roles on nested scopes', () => {
  for (const [axis, value] of [
    ['data-a63-brand', 'b3'],
    ['data-a63-surface', 'n3'],
  ] as const) {
    it(`a ${axis.replace('data-a63-', '')}-only scope under every theme and mode`, () => {
      const cases = themes.flatMap(theme =>
        modes.flatMap(mode =>
          [false, true].map(
            classMode =>
              [
                { 'data-a63-theme': theme, 'data-a63-mode': mode },
                [{ [axis]: value }],
                classMode,
              ] as [Settings, Settings[], boolean]
          )
        )
      )
      expectNoMismatches(cases, scopedRoles)
    })
  }
})
