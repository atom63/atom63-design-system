import { beforeAll, describe, expect, it } from 'vitest'
import manifest from '../../generated/atom63.tokens.json'
import { root } from '../test/apply-styles'

/*
 * Contrast invariants: every text and graphic role meets its floor on everything
 * it may sit on, in every combination of the axes that change colour.
 *
 * contrast.browser.test.ts checks hand-picked pairs. This file derives the pairs
 * from the token manifest (generated/atom63.tokens.json) and the component
 * recipes, and walks the whole domain once (beforeAll); each test reads its share.
 *
 * Domain (DOMAIN_SIZE contexts, asserted by the first test):
 *   grid   theme (modern, aqua, retro, terminal) x mode (light, dark)
 *          x brand (none, b1-b6) x surface palette (none, n1-n6)
 *          x --a63-surface-tint 0-100% in whole steps (the appearance slider
 *          writes integers; the controller clamps to 0-100)          = 39592
 *   auto   brand `auto` with no plate: the ramp the personalization controller
 *          writes from a wallpaper (applyAutoColorRamp in ui-react), for the
 *          fallback colour, grey (saturation 0) and 12 hues x saturation 0.45
 *          and 0.9; x theme x mode x surface palette x tint 0-100% by 10 = 16016
 *   plate  a plate scope (data-a63-plate with brand auto, the plate-scope
 *          test's fixture palette) x theme x mode x tint 0-100%       =   808
 * The colour axes are the data-a63-* attributes in the scopes of the manifest's
 * colour declarations; the first test fails when a new axis or value appears.
 *
 * Pairs (each resolved and measured in every context):
 *   surfaces  every --a63-surface-* colour token whose values are colours (not
 *             the keyword-valued border-style, gloss, highlight, backdrop and
 *             texture tokens): page, panel, overlay, muted, control,
 *             control-hover, sidebar, recessed. Every one must resolve in every
 *             context; a translucent one (control-hover) is composited over the
 *             page and over the panel.
 *   text      every --a63-text-* token on every surface: 4.5:1. Except
 *             --a63-text-tertiary, which is held only where its role doc
 *             promises it. semantics.css: "it keeps WCAG AA 4.5:1 on the page,
 *             the panel, the field fill and the muted fill of a filled field ...
 *             so it keeps 4.5:1 as the surfaces tint"; public-tier.json: "It
 *             clears 4.5:1 on the default page but not on every surface and
 *             theme, so anything that must be read takes secondary." So
 *             tertiary is measured on page, panel, control and muted only.
 *   graphic   every --a63-border-* token, --a63-focus-ring and every status
 *             accent --a63-status-<name> on every surface: 3:1 (WCAG 1.4.11).
 *             Exempt as decorative, per their docs: --a63-border-subtle
 *             ("hairlines between and around surfaces", public-tier.json) and
 *             --a63-border-control ("decorative edges keep --a63-border-control",
 *             semantics.css).
 *   fill      every <x>-foreground token on its fill, <x> or <x>-background,
 *             and on that fill's states <x>-hover, <x>-active, <x>-pressed:
 *             4.5:1, or 2.5:1 for a disabled label. Foregrounds with no fill
 *             token are listed in UNPAIRED with where they sit; a new one fails.
 *   recipe    every rule in the ui-react, inform, widgets and mdx recipes that
 *             paints a foreground and a background each as one token,
 *             `var(--a63-x)` or `var(--a63-x, var(--a63-y))`: `color` with
 *             `background(-color)`, and `--<p>-foreground` with
 *             `--<p>...-background` (a component's base, hover and active
 *             fills, such as the primary button's hover and the message
 *             bubbles). 4.5:1, or 2.5:1 in a disabled rule. A fill a recipe
 *             mixes itself (color-mix() toward transparent) is not measured:
 *             what shows through is the component's parent, which a stylesheet
 *             scan cannot know (a keycap inside a tooltip, a tile whose label
 *             sets its own colour).
 *   step      text-secondary keeps a clear step above text-tertiary on the
 *             surfaces tertiary is held on: its contrast over tertiary's is 1.3
 *             or more (the placeholder step in contrast.browser.test.ts; #506
 *             moved it from 1.14 to about 1.43 on the light page).
 * A translucent fill is composited over the page and over the panel; a
 * translucent foreground over the fill it is measured on.
 *
 * Counterexamples are not fixed here (a colour change is YZ's call). They are
 * grouped by cause in CAUSES, each cause an it.todo. Each pinned pair records the
 * contexts it breaks in (their count and a fingerprint of their indices) and its
 * worst ratio; a pair that breaks anywhere else, or worse, or no longer breaks
 * where pinned, fails. The report is docs/design-system/audits/contrast-invariants.md.
 * A token that does not resolve in a context is a finding, never a crash.
 */

const FLOOR = { text: 4.5, graphic: 3, disabled: 2.5, step: 1.3 } as const

type Entry = { cssVar: string; type: string; value: string; scope?: string }
const entries = manifest.entries as Entry[]
const colorEntries = entries.filter(e => e.type === 'color')
const colorVars = [...new Set(colorEntries.map(e => e.cssVar))].sort()
const has = (name: string) => colorVars.includes(name)

const themes = ['modern', 'aqua', 'retro', 'terminal'] as const
const modes = ['light', 'dark'] as const
const brands = [undefined, 'b1', 'b2', 'b3', 'b4', 'b5', 'b6'] as const
const surfacePalettes = [undefined, 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'] as const
const tints = Array.from({ length: 101 }, (_, i) => i)
const autoTints = Array.from({ length: 11 }, (_, i) => i * 10)
const autoColors = [
  { hue: 217, saturation: 0.9 }, // AUTO_FALLBACK_COLOR
  { hue: 0, saturation: 0 },
  ...Array.from({ length: 12 }, (_, i) => i * 30).flatMap(hue => [
    { hue, saturation: 0.45 },
    { hue, saturation: 0.9 },
  ]),
]
const PLATE = 'contrast-plate'

const DECORATIVE = ['--a63-border-subtle', '--a63-border-control']
const TEXT = colorVars.filter(v => v.startsWith('--a63-text-'))
const GRAPHIC = colorVars.filter(
  v =>
    !DECORATIVE.includes(v) &&
    (v.startsWith('--a63-border-') || v === '--a63-focus-ring' || /^--a63-status-[a-z]+$/.test(v))
)
/* A surface token is a fill when its declarations are colours, not keywords. */
const isKeyword = (value: string) =>
  /^[a-z-]+$/.test(value.trim()) && value.trim() !== 'transparent'
const SURFACES = colorVars.filter(
  v =>
    v.startsWith('--a63-surface-') &&
    colorEntries.filter(e => e.cssVar === v).every(e => !isKeyword(e.value))
)
const TERTIARY_SURFACES = [
  '--a63-surface-page',
  '--a63-surface-panel',
  '--a63-surface-control',
  '--a63-surface-muted',
]
const surfacesFor = (fg: string) =>
  fg === '--a63-text-tertiary' ? SURFACES.filter(s => TERTIARY_SURFACES.includes(s)) : SURFACES

/* Foregrounds with no fill token of their own, and where they sit instead. */
const UNPAIRED: Record<string, string> = {
  ...Object.fromEntries(
    colorVars
      .filter(v => /^--a63-badge-[a-z]+-foreground$/.test(v))
      .map(v => [
        v,
        'an alias of a category, status or action -subtle-foreground, paired on its wash',
      ])
  ),
  '--a63-message-incoming-foreground': 'the incoming bubble, --a63-surface-muted (a recipe pair)',
  '--a63-on-media-foreground':
    'photos and video (media tokens; contrast.browser.test.ts checks the brand fade)',
  '--a63-segment-hover-foreground': 'a hovered segment on the segment track (a recipe pair)',
  '--a63-weather-foreground': 'the weather widget gradient image',
  '--a63-weather-muted-foreground': 'the weather widget gradient image',
  '--a63-widget-foreground': 'the widget card background image or colour',
}

function floorFor(text: string) {
  return /disabled/.test(text) ? FLOOR.disabled : FLOOR.text
}
/* A rule paints a disabled label only when every selector in its list targets the
   disabled state; `:not([data-disabled])` excludes it, so it does not count. */
function targetsDisabled(selectorList: string): boolean {
  return selectorList
    .split(',')
    .every(selector => /disabled/.test(selector.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '')))
}
function fillOf(foreground: string): string | undefined {
  const base = foreground.slice(0, -'-foreground'.length)
  return [base, `${base}-background`].find(has)
}
const FILLS = colorVars
  .filter(v => v.endsWith('-foreground'))
  .flatMap(fg => {
    const bg = fillOf(fg)
    if (!bg) return []
    const states = ['-hover', '-active', '-pressed'].map(s => `${bg}${s}`).filter(has)
    return [bg, ...states].map(fill => ({ fg, bg: fill, floor: floorFor(fg) }))
  })

/* Recipe pairs: a rule that sets a foreground and a background from tokens. */
const recipeFiles = import.meta.glob(
  [
    '../../../ui-react/src/**/*.css',
    '../../../inform/src/**/*.css',
    '../../../widgets/src/**/*.css',
    '../../../mdx/src/**/*.css',
  ],
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>

interface RecipePair {
  fg: string
  bg: string
  floor: number
  source: string
}
function recipePairs(): RecipePair[] {
  const found = new Map<string, RecipePair>()
  const tokenOnly = (value: string) => {
    const m = /^var\(\s*(--a63-[\w-]+)\s*(?:,\s*var\(\s*--a63-[\w-]+\s*\)\s*)?\)$/.exec(value)
    return m !== null && has(m[1]!)
  }
  for (const [file, css] of Object.entries(recipeFiles)) {
    const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
    for (const [, selector, body] of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const decls = body!
        .split(';')
        .map(d => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()] as const)
        .filter(([p, v]) => p && v && tokenOnly(v))
      for (const [fp, fv] of decls) {
        const prefix = fp === 'color' ? '' : fp.endsWith('-foreground') ? fp.slice(0, -10) : null
        if (prefix === null) continue
        for (const [bp, bv] of decls) {
          const match =
            prefix === ''
              ? bp === 'background' || bp === 'background-color'
              : bp.startsWith(prefix) && bp.endsWith('-background')
          if (!match) continue
          const key = `${fv} on ${bv}`
          const where = selector!.trim().replace(/\s+/g, ' ')
          const floor = targetsDisabled(where) ? FLOOR.disabled : floorFor(fv)
          // The same pair in several rules keeps the strictest floor.
          if ((found.get(key)?.floor ?? 0) >= floor) continue
          found.set(key, { fg: fv, bg: bv, floor, source: `${file.split('/src/')[1]} ${where}` })
        }
      }
    }
  }
  return [...found.values()].sort((a, b) => (a.fg + a.bg).localeCompare(b.fg + b.bg))
}
const RECIPES = recipePairs()

/* Counterexamples, one row per cause. Each pair: the contexts it breaks in (count
   and fingerprint) and the worst ratio, measured on this commit. */
interface Pinned {
  contexts: number
  fingerprint: string
  worst: number
}
interface Cause {
  cause: string
  worst: string
  pairs: Record<string, Pinned>
}
const CAUSES: Cause[] = [
  {
    cause:
      "text, borders and status accents on the hover and selection plates (--a63-surface-control-hover, the outline button's hover fill)",
    worst: '1.48 at aqua/dark brand=b3 surface=n2 tint=100%',
    pairs: {
      '--a63-border-danger on --a63-surface-control-hover over --a63-surface-page < 3:1': {
        contexts: 49008,
        fingerprint: '912127e2',
        worst: 1.51,
      },
      '--a63-border-danger on --a63-surface-control-hover over --a63-surface-panel < 3:1': {
        contexts: 50373,
        fingerprint: 'de90154e',
        worst: 1.48,
      },
      '--a63-border-input on --a63-surface-control-hover over --a63-surface-page < 3:1': {
        contexts: 39984,
        fingerprint: '2dc68632',
        worst: 1.85,
      },
      '--a63-border-input on --a63-surface-control-hover over --a63-surface-panel < 3:1': {
        contexts: 39602,
        fingerprint: 'b889541e',
        worst: 1.82,
      },
      '--a63-status-danger on --a63-surface-control-hover over --a63-surface-page < 3:1': {
        contexts: 22269,
        fingerprint: '3e8c28e6',
        worst: 1.51,
      },
      '--a63-status-danger on --a63-surface-control-hover over --a63-surface-panel < 3:1': {
        contexts: 23661,
        fingerprint: '94cb41d2',
        worst: 1.48,
      },
      '--a63-status-info on --a63-surface-control-hover over --a63-surface-page < 3:1': {
        contexts: 14821,
        fingerprint: 'caa05f62',
        worst: 1.71,
      },
      '--a63-status-info on --a63-surface-control-hover over --a63-surface-panel < 3:1': {
        contexts: 16028,
        fingerprint: '670698bd',
        worst: 1.68,
      },
      '--a63-status-success on --a63-surface-control-hover over --a63-surface-page < 3:1': {
        contexts: 14437,
        fingerprint: '01018801',
        worst: 2.43,
      },
      '--a63-status-success on --a63-surface-control-hover over --a63-surface-panel < 3:1': {
        contexts: 14253,
        fingerprint: '72b60c59',
        worst: 2.4,
      },
      '--a63-status-warning on --a63-surface-control-hover over --a63-surface-page < 3:1': {
        contexts: 26565,
        fingerprint: '3cf90dff',
        worst: 2.21,
      },
      '--a63-status-warning on --a63-surface-control-hover over --a63-surface-panel < 3:1': {
        contexts: 25964,
        fingerprint: '22b39946',
        worst: 2.25,
      },
      '--a63-text-accent on --a63-surface-control-hover over --a63-surface-page < 4.5:1': {
        contexts: 14547,
        fingerprint: '5708c721',
        worst: 3.29,
      },
      '--a63-text-accent on --a63-surface-control-hover over --a63-surface-panel < 4.5:1': {
        contexts: 15869,
        fingerprint: 'a940d782',
        worst: 3.2,
      },
      '--a63-text-danger on --a63-surface-control-hover over --a63-surface-page < 4.5:1': {
        contexts: 18408,
        fingerprint: '7a814022',
        worst: 2.71,
      },
      '--a63-text-danger on --a63-surface-control-hover over --a63-surface-panel < 4.5:1': {
        contexts: 18654,
        fingerprint: '1887f066',
        worst: 2.65,
      },
      '--a63-text-info on --a63-surface-control-hover over --a63-surface-page < 4.5:1': {
        contexts: 4773,
        fingerprint: '6a8be5b2',
        worst: 3.23,
      },
      '--a63-text-info on --a63-surface-control-hover over --a63-surface-panel < 4.5:1': {
        contexts: 6133,
        fingerprint: '493df312',
        worst: 3.17,
      },
      '--a63-text-primary on --a63-surface-control-hover over --a63-surface-page < 4.5:1': {
        contexts: 5562,
        fingerprint: '430d577b',
        worst: 1.87,
      },
      '--a63-text-primary on --a63-surface-control-hover over --a63-surface-panel < 4.5:1': {
        contexts: 5752,
        fingerprint: '89c7d3fd',
        worst: 1.83,
      },
      '--a63-text-secondary on --a63-surface-control-hover over --a63-surface-page < 4.5:1': {
        contexts: 4165,
        fingerprint: 'd5a3ea1a',
        worst: 3.24,
      },
      '--a63-text-secondary on --a63-surface-control-hover over --a63-surface-panel < 4.5:1': {
        contexts: 5398,
        fingerprint: '7a25b74b',
        worst: 3.18,
      },
      '--a63-text-success on --a63-surface-control-hover over --a63-surface-page < 4.5:1': {
        contexts: 626,
        fingerprint: 'd7f67a0d',
        worst: 4.05,
      },
      '--a63-text-success on --a63-surface-control-hover over --a63-surface-panel < 4.5:1': {
        contexts: 633,
        fingerprint: '81f4ec46',
        worst: 3.97,
      },
      '--a63-text-warning on --a63-surface-control-hover over --a63-surface-page < 4.5:1': {
        contexts: 514,
        fingerprint: '3e925647',
        worst: 3.92,
      },
      '--a63-text-warning on --a63-surface-control-hover over --a63-surface-panel < 4.5:1': {
        contexts: 808,
        fingerprint: 'fd461bc5',
        worst: 3.84,
      },
      'var(--a63-text-primary) on var(--a63-control-outline-hover-background) over --a63-surface-panel < 4.5:1':
        { contexts: 727, fingerprint: '5ea213c8', worst: 4.45 },
      'var(--a63-text-primary) on var(--a63-surface-control-hover) over --a63-surface-page < 4.5:1':
        { contexts: 5562, fingerprint: '430d577b', worst: 1.87 },
      'var(--a63-text-primary) on var(--a63-surface-control-hover) over --a63-surface-panel < 4.5:1':
        { contexts: 5752, fingerprint: '89c7d3fd', worst: 1.83 },
    },
  },
  {
    cause:
      '--a63-border-input, which mixes toward brand 500 with the tint, under 3:1 on every surface',
    worst: '2.28 at modern/light brand=b2 surface=- tint=99%',
    pairs: {
      '--a63-border-input on --a63-surface-control < 3:1': {
        contexts: 1161,
        fingerprint: '0d144919',
        worst: 2.71,
      },
      '--a63-border-input on --a63-surface-muted < 3:1': {
        contexts: 9439,
        fingerprint: 'd0b40d0c',
        worst: 2.28,
      },
      '--a63-border-input on --a63-surface-overlay < 3:1': {
        contexts: 6914,
        fingerprint: '0f1ab210',
        worst: 2.71,
      },
      '--a63-border-input on --a63-surface-page < 3:1': {
        contexts: 2147,
        fingerprint: '0f30a70d',
        worst: 2.5,
      },
      '--a63-border-input on --a63-surface-panel < 3:1': {
        contexts: 1486,
        fingerprint: '5a9ae277',
        worst: 2.61,
      },
      '--a63-border-input on --a63-surface-recessed < 3:1': {
        contexts: 7980,
        fingerprint: '12c1fee5',
        worst: 2.28,
      },
      '--a63-border-input on --a63-surface-sidebar < 3:1': {
        contexts: 7980,
        fingerprint: '12c1fee5',
        worst: 2.28,
      },
    },
  },
  {
    cause:
      'the danger border and the success and warning accents under 3:1 on the muted fill, and the danger border on the page',
    worst: '2.53 at modern/light brand=b6 surface=- tint=99%',
    pairs: {
      '--a63-border-danger on --a63-surface-muted < 3:1': {
        contexts: 19904,
        fingerprint: '67c39285',
        worst: 2.61,
      },
      '--a63-border-danger on --a63-surface-page < 3:1': {
        contexts: 2102,
        fingerprint: 'a4c66759',
        worst: 2.9,
      },
      '--a63-border-danger on --a63-surface-recessed < 3:1': {
        contexts: 19904,
        fingerprint: '67c39285',
        worst: 2.61,
      },
      '--a63-border-danger on --a63-surface-sidebar < 3:1': {
        contexts: 19904,
        fingerprint: '67c39285',
        worst: 2.61,
      },
      '--a63-status-success on --a63-surface-muted < 3:1': {
        contexts: 2628,
        fingerprint: '14d131cd',
        worst: 2.78,
      },
      '--a63-status-success on --a63-surface-recessed < 3:1': {
        contexts: 2628,
        fingerprint: '14d131cd',
        worst: 2.78,
      },
      '--a63-status-success on --a63-surface-sidebar < 3:1': {
        contexts: 2628,
        fingerprint: '14d131cd',
        worst: 2.78,
      },
      '--a63-status-warning on --a63-surface-muted < 3:1': {
        contexts: 16132,
        fingerprint: 'c67f008d',
        worst: 2.53,
      },
      '--a63-status-warning on --a63-surface-recessed < 3:1': {
        contexts: 16132,
        fingerprint: 'c67f008d',
        worst: 2.53,
      },
      '--a63-status-warning on --a63-surface-sidebar < 3:1': {
        contexts: 16132,
        fingerprint: 'c67f008d',
        worst: 2.53,
      },
    },
  },
  {
    cause: 'the primary text and the neutral selection on the muted, overlay and menu fills',
    worst: '3.90 at terminal/dark brand=b3 surface=- tint=98%',
    pairs: {
      '--a63-selected-foreground on --a63-selected-background < 4.5:1': {
        contexts: 403,
        fingerprint: '5cc1b66c',
        worst: 3.91,
      },
      '--a63-text-primary on --a63-surface-muted < 4.5:1': {
        contexts: 403,
        fingerprint: '5cc1b66c',
        worst: 3.91,
      },
      '--a63-text-primary on --a63-surface-overlay < 4.5:1': {
        contexts: 1086,
        fingerprint: '4217feaf',
        worst: 3.9,
      },
      'var(--a63-selected-foreground) on var(--a63-selected-background) < 4.5:1': {
        contexts: 403,
        fingerprint: '5cc1b66c',
        worst: 3.91,
      },
      'var(--a63-text-primary) on var(--a63-menu-popup-background, var(--a63-surface-overlay)) < 4.5:1':
        { contexts: 1086, fingerprint: '4217feaf', worst: 3.9 },
      'var(--a63-text-primary) on var(--a63-surface-muted) < 4.5:1': {
        contexts: 403,
        fingerprint: '5cc1b66c',
        worst: 3.91,
      },
      'var(--a63-text-primary) on var(--a63-surface-overlay) < 4.5:1': {
        contexts: 1086,
        fingerprint: '4217feaf',
        worst: 3.9,
      },
    },
  },
  {
    cause: '--a63-text-danger on the muted fill',
    worst: '4.47 at modern/light brand=b6 surface=- tint=99%',
    pairs: {
      '--a63-text-danger on --a63-surface-muted < 4.5:1': {
        contexts: 132,
        fingerprint: 'e79c644d',
        worst: 4.47,
      },
      '--a63-text-danger on --a63-surface-recessed < 4.5:1': {
        contexts: 132,
        fingerprint: 'e79c644d',
        worst: 4.47,
      },
      '--a63-text-danger on --a63-surface-sidebar < 4.5:1': {
        contexts: 132,
        fingerprint: 'e79c644d',
        worst: 4.47,
      },
    },
  },
  {
    cause: '--a63-text-accent on the muted fill with a wallpaper ramp',
    worst: '4.26 at modern/light brand=auto(h120 s0.9) surface=- tint=100%',
    pairs: {
      '--a63-text-accent on --a63-surface-muted < 4.5:1': {
        contexts: 1016,
        fingerprint: 'e3c23af5',
        worst: 4.26,
      },
      '--a63-text-accent on --a63-surface-recessed < 4.5:1': {
        contexts: 1016,
        fingerprint: 'e3c23af5',
        worst: 4.26,
      },
      '--a63-text-accent on --a63-surface-sidebar < 4.5:1': {
        contexts: 1016,
        fingerprint: 'e3c23af5',
        worst: 4.26,
      },
    },
  },
  {
    cause: 'the sky, fuchsia and red chips: -subtle-foreground on its own wash over the page',
    worst: '4.29 at modern/light brand=b6 surface=- tint=98%',
    pairs: {
      '--a63-category-fuchsia-subtle-foreground on --a63-category-fuchsia-subtle over --a63-surface-page < 4.5:1':
        { contexts: 766, fingerprint: '6b7f16f9', worst: 4.41 },
      '--a63-category-red-subtle-foreground on --a63-category-red-subtle over --a63-surface-page < 4.5:1':
        { contexts: 516, fingerprint: '4a7a29ad', worst: 4.45 },
      '--a63-category-sky-subtle-foreground on --a63-category-sky-subtle over --a63-surface-page < 4.5:1':
        { contexts: 2126, fingerprint: '96e3df59', worst: 4.29 },
    },
  },
  {
    cause: 'the accent selection: its foreground on its wash, with a wallpaper ramp or the plate',
    worst: '4.08 at aqua/light brand=auto(h120 s0.9) surface=n4 tint=0%',
    pairs: {
      '--a63-selected-accent-foreground on --a63-selected-accent-background over --a63-surface-page < 4.5:1':
        { contexts: 3229, fingerprint: '9f2ac87d', worst: 4.08 },
      '--a63-selected-accent-foreground on --a63-selected-accent-background over --a63-surface-panel < 4.5:1':
        { contexts: 1471, fingerprint: 'efd84a59', worst: 4.24 },
      'var(--a63-selected-accent-foreground) on var(--a63-selected-accent-background) over --a63-surface-page < 4.5:1':
        { contexts: 3229, fingerprint: '9f2ac87d', worst: 4.08 },
      'var(--a63-selected-accent-foreground) on var(--a63-selected-accent-background) over --a63-surface-panel < 4.5:1':
        { contexts: 1471, fingerprint: 'efd84a59', worst: 4.24 },
    },
  },
  {
    cause: 'the disabled label on the disabled fill, under 2.5:1',
    worst: '2.32 at modern/light brand=b6 surface=n2 tint=99%',
    pairs: {
      '--a63-action-disabled-foreground on --a63-action-disabled-background < 2.5:1': {
        contexts: 2212,
        fingerprint: '0bc1ba8d',
        worst: 2.32,
      },
      'var(--a63-action-disabled-foreground) on var(--a63-action-disabled-background) < 2.5:1': {
        contexts: 2212,
        fingerprint: '0bc1ba8d',
        worst: 2.32,
      },
    },
  },
  {
    cause:
      '--a63-text-tertiary on the page and the muted fill, two of the surfaces its doc promises',
    worst: '4.36 at modern/light brand=auto surface=- tint=0% plate',
    pairs: {
      '--a63-text-tertiary on --a63-surface-muted < 4.5:1': {
        contexts: 9,
        fingerprint: '6308ed19',
        worst: 4.49,
      },
      '--a63-text-tertiary on --a63-surface-page < 4.5:1': {
        contexts: 30,
        fingerprint: '41374825',
        worst: 4.36,
      },
    },
  },
  {
    cause: 'text-secondary less than a 1.3 step above text-tertiary (under the plate, below it)',
    worst: '0.95 at terminal/light brand=auto surface=- tint=17% plate',
    pairs: {
      'step --a63-text-secondary / --a63-text-tertiary on --a63-surface-control < 1.3': {
        contexts: 6257,
        fingerprint: '965ca121',
        worst: 0.95,
      },
      'step --a63-text-secondary / --a63-text-tertiary on --a63-surface-muted < 1.3': {
        contexts: 6257,
        fingerprint: '965ca121',
        worst: 0.95,
      },
      'step --a63-text-secondary / --a63-text-tertiary on --a63-surface-page < 1.3': {
        contexts: 6257,
        fingerprint: '965ca121',
        worst: 0.95,
      },
      'step --a63-text-secondary / --a63-text-tertiary on --a63-surface-panel < 1.3': {
        contexts: 6257,
        fingerprint: '965ca121',
        worst: 0.95,
      },
    },
  },
]

// ---------------------------------------------------------------------------

interface Rgb {
  r: number
  g: number
  b: number
  a: number
}
const canvas = document.createElement('canvas')
canvas.width = 1
canvas.height = 1
const paint = canvas.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true })!
const parsed = new Map<string, Rgb>()
/* Paint one pixel and read sRGB: works for any computed colour syntax. */
function parse(color: string): Rgb {
  let hit = parsed.get(color)
  if (hit) return hit
  paint.clearRect(0, 0, 1, 1)
  paint.fillStyle = color
  paint.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0, a = 0] = paint.getImageData(0, 0, 1, 1).data
  hit = { r, g, b, a: a / 255 }
  parsed.set(color, hit)
  return hit
}
const linear = (c: number) => {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}
const luminance = ({ r, g, b }: Rgb) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
function over(top: Rgb, bottom: Rgb): Rgb {
  const a = top.a
  return {
    r: top.r * a + bottom.r * (1 - a),
    g: top.g * a + bottom.g * (1 - a),
    b: top.b * a + bottom.b * (1 - a),
    a: 1,
  }
}
function contrast(fg: Rgb, bg: Rgb): number {
  const l1 = luminance(over(fg, bg))
  const l2 = luminance(bg)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}
const OPAQUE = 0.98

// ---------------------------------------------------------------------------

interface Context {
  theme: string
  mode: string
  brand?: string
  surface?: string
  tint: number
  auto?: { hue: number; saturation: number }
  plate?: boolean
}
const label = (c: Context) => {
  const brand = c.auto ? `auto(h${c.auto.hue} s${c.auto.saturation})` : (c.brand ?? '-')
  return `${c.theme}/${c.mode} brand=${brand} surface=${c.surface ?? '-'} tint=${c.tint}%${c.plate ? ' plate' : ''}`
}

type AutoRamp = (root: HTMLElement, color: { hue: number; saturation: number }) => void
interface Loaded {
  plate: boolean
  autoRamp?: AutoRamp
  clearRamp?: (root: HTMLElement) => void
}

function domain(loaded: Loaded): Context[] {
  const out: Context[] = []
  const each = (f: (theme: string, mode: string) => void) => {
    for (const theme of themes) for (const mode of modes) f(theme, mode)
  }
  for (const tint of tints)
    for (const brand of brands)
      for (const surface of surfacePalettes)
        each((theme, mode) => out.push({ theme, mode, brand, surface, tint }))
  if (loaded.autoRamp)
    for (const auto of autoColors)
      for (const tint of autoTints)
        for (const surface of surfacePalettes)
          each((theme, mode) => out.push({ theme, mode, brand: 'auto', surface, tint, auto }))
  if (loaded.plate)
    for (const tint of tints)
      each((theme, mode) => out.push({ theme, mode, brand: 'auto', tint, plate: true }))
  return out
}
const DOMAIN_SIZE = 39592 + 16016 + 808

function apply(c: Context, loaded: Loaded) {
  const el = root()
  el.setAttribute('data-a63-theme', c.theme)
  el.setAttribute('data-a63-mode', c.mode)
  el.classList.remove('light', 'dark')
  el.classList.add(c.mode)
  for (const [attr, value] of [
    ['data-a63-brand', c.brand],
    ['data-a63-surface', c.surface],
    ['data-a63-plate', c.plate ? PLATE : undefined],
  ] as const) {
    if (value) el.setAttribute(attr, value)
    else el.removeAttribute(attr)
  }
  el.style.setProperty('--a63-surface-tint', `${c.tint}%`)
  loaded.clearRamp?.(el)
  if (c.auto) loaded.autoRamp!(el, c.auto)
}

function reset(loaded: Loaded) {
  const el = root()
  for (const attr of [
    'data-a63-theme',
    'data-a63-mode',
    'data-a63-brand',
    'data-a63-surface',
    'data-a63-plate',
  ])
    el.removeAttribute(attr)
  el.classList.remove('light', 'dark')
  el.style.removeProperty('--a63-surface-tint')
  loaded.clearRamp?.(el)
  document.body.replaceChildren()
  document.head.querySelector('style[data-contrast-plate]')?.remove()
}

/* Loaded at run time, so the file still runs on commits that predate them. */
async function load(): Promise<Loaded> {
  const loaded: Loaded = { plate: false }
  try {
    const url = new URL('../../../../scripts/design-system/lib/plate-palette.mjs', import.meta.url)
    const lib = await import(/* @vite-ignore */ url.href)
    // The plate-scope test's fixture: a light sky, a dark ink band and a red accent.
    const repeat = (rgb: number[], n: number) => Array.from({ length: n }, () => rgb)
    const sky = [232, 236, 240]
    const pixels = [...repeat(sky, 600), ...repeat([20, 26, 34], 340), ...repeat([214, 40, 38], 30)]
    const palette = lib.platePalette({
      plate: lib.quantize(pixels, 3),
      safeArea: lib.quantize(repeat(sky, 20), 1),
    })
    const style = document.createElement('style')
    style.dataset.contrastPlate = ''
    style.textContent = lib.plateScopeCss(PLATE, palette, 'contrast-invariants fixture')
    document.head.append(style)
    loaded.plate = true
  } catch {
    // no plate palette on this commit
  }
  try {
    const url = new URL('../../../ui-react/src/theme/core/auto-primary.ts', import.meta.url)
    const lib = await import(/* @vite-ignore */ url.href)
    loaded.autoRamp = lib.applyAutoColorRamp
    loaded.clearRamp = lib.clearAutoColorRamp
  } catch {
    // no auto ramp on this commit
  }
  return loaded
}

// ---------------------------------------------------------------------------

type Kind = 'surface' | 'text' | 'graphic' | 'fill' | 'recipe' | 'step'
interface Finding {
  key: string
  kind: Kind
  fg: string
  failing: number[]
  worstRatio: number
  worst: string
}

let loaded: Loaded = { plate: false }
let walked = 0
const findings = new Map<string, Finding>()
/* Contexts each foreground was measured in, by kind. */
const measured = new Map<string, Set<number>>()
/* The step on the light page at tint 0 with a built-in brand, for #506. */
const lightPageSteps: Array<{ where: string; step: number }> = []

function note(key: string, kind: Kind, fg: string, index: number, ratio: number, where: string) {
  let f = findings.get(key)
  if (!f) {
    f = { key, kind, fg, failing: [], worstRatio: ratio, worst: where }
    findings.set(key, f)
  }
  if (f.failing.at(-1) !== index) f.failing.push(index)
  if (ratio < f.worstRatio) Object.assign(f, { worstRatio: ratio, worst: where })
}

function fingerprint(indices: number[]): string {
  let h = 0x811c9dc5
  for (const i of indices) {
    h ^= i
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

beforeAll(async () => {
  loaded = await load()
  const host = document.createElement('div')
  const SENTINEL = 'rgb(1, 2, 3)'
  host.style.color = SENTINEL
  const expressions = new Set<string>([
    ...TEXT,
    ...GRAPHIC,
    ...SURFACES,
    '--a63-surface-page',
    '--a63-surface-panel',
    ...FILLS.flatMap(p => [p.fg, p.bg]),
    ...RECIPES.flatMap(p => [p.fg, p.bg]),
  ])
  const probes = [...expressions].map(expr => {
    const probe = document.createElement('i')
    probe.style.color = expr.startsWith('--') ? `var(${expr})` : expr
    host.append(probe)
    return [expr, probe] as const
  })
  document.body.replaceChildren(host)

  for (const [index, c] of domain(loaded).entries()) {
    apply(c, loaded)
    walked++
    const where = label(c)
    const value = new Map<string, Rgb>()
    for (const [expr, probe] of probes) {
      const css = getComputedStyle(probe).color
      if (css !== SENTINEL) value.set(expr, parse(css))
    }
    const get = (kind: Kind, expr: string) => {
      const rgb = value.get(expr)
      if (!rgb) note(`${expr} does not resolve to a colour`, kind, expr, index, 0, where)
      return rgb
    }
    for (const s of SURFACES) get('surface', s)
    const page = value.get('--a63-surface-page')
    const panel = value.get('--a63-surface-panel')

    /* The colours a fill presents: itself when opaque, else over the page and the panel. */
    const bases = (kind: Kind, bg: string): Array<[string, Rgb]> => {
      const fill = get(kind, bg)
      if (!fill) return []
      if (fill.a >= OPAQUE) return [['', fill]]
      const out: Array<[string, Rgb]> = []
      if (page) out.push([' over --a63-surface-page', over(fill, page)])
      if (panel) out.push([' over --a63-surface-panel', over(fill, panel)])
      return out
    }
    const measure = (kind: Kind, fg: string, bg: string, floor: number) => {
      const ink = get(kind, fg)
      if (!ink) return
      for (const [suffix, base] of bases(kind, bg)) {
        const id = `${kind} ${fg}`
        let seen = measured.get(id)
        if (!seen) measured.set(id, (seen = new Set()))
        seen.add(index)
        const ratio = contrast(ink, base)
        if (ratio < floor)
          note(`${fg} on ${bg}${suffix} < ${floor}:1`, kind, fg, index, ratio, where)
      }
    }

    for (const fg of TEXT) for (const bg of surfacesFor(fg)) measure('text', fg, bg, FLOOR.text)
    for (const fg of GRAPHIC) for (const bg of SURFACES) measure('graphic', fg, bg, FLOOR.graphic)
    for (const { fg, bg, floor } of FILLS) measure('fill', fg, bg, floor)
    for (const { fg, bg, floor } of RECIPES) measure('recipe', fg, bg, floor)

    const secondary = get('step', '--a63-text-secondary')
    const tertiary = get('step', '--a63-text-tertiary')
    if (!secondary || !tertiary) continue
    for (const bg of TERTIARY_SURFACES) {
      for (const [suffix, base] of bases('step', bg)) {
        const step = contrast(secondary, base) / contrast(tertiary, base)
        if (
          bg === '--a63-surface-page' &&
          c.mode === 'light' &&
          c.tint === 0 &&
          !c.auto &&
          !c.plate
        )
          lightPageSteps.push({ where, step })
        if (step < FLOOR.step)
          note(
            `step --a63-text-secondary / --a63-text-tertiary on ${bg}${suffix} < ${FLOOR.step}`,
            'step',
            '--a63-text-tertiary',
            index,
            step,
            where
          )
      }
    }
  }
  reset(loaded)
}, 600_000)

// ---------------------------------------------------------------------------

const pinned = new Map(
  CAUSES.flatMap(cause => Object.entries(cause.pairs).map(([key, pin]) => [key, pin] as const))
)
const kindOf = (key: string): Kind | undefined =>
  findings.get(key)?.kind ?? (key.startsWith('step ') ? 'step' : undefined)
const describeFinding = (f: Finding) =>
  `'${f.key}': { contexts: ${f.failing.length}, fingerprint: '${fingerprint(f.failing)}', worst: ${f.worstRatio.toFixed(2)} }, // ${f.worst}`

/* Findings in `select` that differ from their pinned row: new, breaking in other
   contexts than pinned, or worse. With `exact`, a pinned pair of `kind` that holds
   now, or got better, is reported too, so CAUSES stays true. */
function drift(select: (f: Finding) => boolean, exact?: Kind) {
  const out: string[] = []
  const seen = new Set<string>()
  for (const f of [...findings.values()].filter(select)) {
    seen.add(f.key)
    const row = pinned.get(f.key)
    const line = describeFinding(f)
    if (!row) {
      out.push(`new: ${line}`)
      continue
    }
    const worst = Number(f.worstRatio.toFixed(2))
    const same = f.failing.length === row.contexts && fingerprint(f.failing) === row.fingerprint
    if (worst < row.worst) out.push(`worse than pinned ${row.worst}: ${line}`)
    if (!same) out.push(`breaks in other contexts than pinned (${row.contexts}): ${line}`)
    if (exact && worst > row.worst) out.push(`better than pinned ${row.worst}, update: ${line}`)
  }
  if (exact)
    for (const key of pinned.keys())
      if (!seen.has(key) && (kindOf(key) ?? exact) === exact && !findings.has(key))
        out.push(`pinned but holds now, remove it: ${key}`)
  return out
}

describe('contrast invariants: the domain', () => {
  it('walks every colour axis the manifest declares, and every context', () => {
    const axes: Record<string, Set<string>> = {}
    for (const e of colorEntries)
      for (const [, axis, value] of (e.scope ?? '').matchAll(
        /data-a63-([a-z-]+)(?:=["']?([a-z0-9-]+))?/g
      ))
        (axes[axis!] ??= new Set()).add(value ?? '')
    const declared = Object.fromEntries(
      Object.entries(axes).map(([axis, values]) => [axis, [...values].filter(Boolean).sort()])
    )
    expect(declared).toEqual({
      brand: [...brands.filter(Boolean), 'auto'].sort(),
      mode: [...modes].sort(),
      surface: [...surfacePalettes.filter(Boolean)].sort(),
      theme: [...themes].sort(),
    })
    expect(loaded.plate, 'the plate fixture loads').toBe(true)
    expect(loaded.autoRamp, 'the auto ramp loads').toBeTypeOf('function')
    expect(walked).toBe(DOMAIN_SIZE)
  })

  it('resolves every surface in every context', () => {
    expect(SURFACES).toEqual([
      '--a63-surface-control',
      '--a63-surface-control-hover',
      '--a63-surface-muted',
      '--a63-surface-overlay',
      '--a63-surface-page',
      '--a63-surface-panel',
      '--a63-surface-recessed',
      '--a63-surface-sidebar',
    ])
    const out = [...findings.values()].filter(f => f.kind === 'surface').map(describeFinding)
    expect(out, out.join('\n')).toEqual([])
  })

  it('measures every role in every context', () => {
    const roles: Array<[Kind, string]> = [
      ...TEXT.map(fg => ['text', fg] as [Kind, string]),
      ...GRAPHIC.map(fg => ['graphic', fg] as [Kind, string]),
      ...FILLS.map(p => ['fill', p.fg] as [Kind, string]),
      ...RECIPES.map(p => ['recipe', p.fg] as [Kind, string]),
    ]
    const missing = roles
      .map(([kind, fg]) => [`${kind} ${fg}`, measured.get(`${kind} ${fg}`)?.size ?? 0] as const)
      .filter(([, n]) => n !== walked)
      .map(([id, n]) => `${id}: measured in ${n} of ${walked}`)
    expect(missing, missing.join('\n')).toEqual([])
    expect(RECIPES.length).toBeGreaterThan(0)
  })

  it('gives the 2.5:1 floor only to rules that target the disabled state', () => {
    expect(targetsDisabled('.a63-Toggle:hover:not([data-pressed]):not([data-disabled])')).toBe(
      false
    )
    expect(targetsDisabled('.a63-Button:disabled, .a63-Button[data-disabled]')).toBe(true)
    expect(targetsDisabled('.a63-Button[data-disabled], .a63-Button:hover')).toBe(false)
    const hover = RECIPES.find(
      p =>
        p.fg === 'var(--a63-segment-hover-foreground, var(--a63-text-primary))' &&
        p.bg === 'var(--a63-segment-background, var(--a63-surface-muted))'
    )
    expect(hover?.source).toMatch(
      /toggle-group\.css .*:hover:not\(\[data-pressed\]\):not\(\[data-disabled\]\)/
    )
    expect(hover?.floor).toBe(FLOOR.text)
  })

  it('pairs every foreground with its fill, or says where it sits', () => {
    const unpaired = colorVars.filter(v => v.endsWith('-foreground') && !fillOf(v)).sort()
    expect(unpaired).toEqual(Object.keys(UNPAIRED).sort())
  })
})

describe('contrast invariants: every role meets its floor', () => {
  for (const kind of ['text', 'graphic', 'fill', 'recipe', 'step'] as const) {
    it(`${kind} pairs hold across the domain, apart from the pinned causes`, () => {
      const out = drift(f => f.kind === kind, kind)
      expect(out, out.join('\n')).toEqual([])
    })
  }

  for (const c of CAUSES)
    it.todo(`counterexample: ${c.cause}; worst ${c.worst} (${Object.keys(c.pairs).length} pairs)`)
})

describe('replays #332 (a5e997ec): secondary and tertiary text on tinted surfaces', () => {
  it('keeps text-secondary and text-tertiary at 4.5:1 on their surfaces at every tint', () => {
    const roles = ['--a63-text-secondary', '--a63-text-tertiary']
    for (const role of roles) expect(measured.get(`text ${role}`)?.size, role).toBe(walked)
    const out = drift(f => f.kind === 'text' && roles.includes(f.fg))
    expect(out, out.join('\n')).toEqual([])
  })
})

describe('replays #145 (8087c69b): focus ring against the control and the page', () => {
  it('keeps the focus ring at 3:1 on every surface, brand, theme and mode', () => {
    expect(GRAPHIC).toContain('--a63-focus-ring')
    expect(measured.get('graphic --a63-focus-ring')?.size).toBe(walked)
    const out = drift(f => f.kind === 'graphic' && f.fg === '--a63-focus-ring')
    expect(out, out.join('\n')).toEqual([])
  })
})

describe('replays #506 (75848f50): light text-secondary a clear step above tertiary', () => {
  it('keeps text-secondary a 1.3 step above text-tertiary on the untinted light page', () => {
    // 4 themes x 7 brands x 7 surface palettes, no exemptions.
    expect(lightPageSteps).toHaveLength(196)
    const low = lightPageSteps
      .filter(s => s.step < FLOOR.step)
      .map(s => `${s.where}: ${s.step.toFixed(2)}`)
    expect(low, low.join('\n')).toEqual([])
  })

  it('keeps the step on every tertiary surface, apart from the pinned causes', () => {
    const out = drift(f => f.kind === 'step')
    expect(out, out.join('\n')).toEqual([])
  })
})
