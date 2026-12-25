import { beforeAll, describe, expect, it } from 'vitest'
import manifest from '../../generated/atom63.tokens.json'
import { root } from '../test/apply-styles'
import { floorIn, SHADCN_FLOOR } from '../test/shadcn-floor'
import { themeIds } from '../test/themes'

/*
 * Contrast invariants: every text and graphic role meets its floor on everything
 * it may sit on, in every combination of the axes that change colour.
 *
 * contrast.browser.test.ts checks hand-picked pairs. This file derives the pairs
 * from the token manifest (generated/atom63.tokens.json) and the component
 * recipes, and walks the whole domain once (beforeAll); each test reads its share.
 *
 * Domain (DOMAIN_SIZE contexts, asserted by the first test):
 *   grid   theme (every theme folder) x mode (light, dark)
 *          x brand (none, blue … rose) x surface palette (none, gray … sand)
 *          x --a63-surface-tint 0-100% in whole steps (the appearance slider
 *          writes integers; the controller clamps to 0-100)          = 39592
 *   auto   brand `auto` with no plate: the ramp the personalization controller
 *          writes from a wallpaper (applyAutoColorRamp in ui-react), for the
 *          fallback colour, grey (saturation 0) and 12 hues x saturation 0.45
 *          and 0.9; x theme x mode x surface palette x tint 0-100% by 10 = 16016
 *   plate  a plate scope (data-a63-plate with brand auto, the plate-scope
 *          test's fixture palette) x theme x mode x tint 0-100%       =   808
 * Pull requests that leave the palette alone walk a sample of it (every tenth tint, and
 * auto at 0, 50 and 100%), which still fails on a new pair or a worse ratio. The whole
 * domain, with the exact contexts of the pinned pairs, takes about four minutes and runs
 * with VITE_CONTRAST_DOMAIN=full: when the palette changes, nightly and before a release
 * (scripts/design-system/lib/ci-plan.mjs).
 *
 * The colour axes are the data-a63-* attributes in the scopes of the manifest's
 * colour declarations; the first test fails when a new axis or value appears.
 *
 * Pairs (each resolved and measured in every context):
 *   surfaces  every --a63-surface-* colour token whose values are colours (not
 *             the keyword-valued border-style, gloss, highlight and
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
 *   not on the hover plate  the info, success and warning text, the info and
 *             warning status accents and --a63-border-input are not measured
 *             on --a63-surface-control-hover: no component draws them there
 *             (NOT_ON_HOVER_PLATE, YZ's decision).
 *   state     a hover, highlight or selection fill stays visibly apart from
 *             its host (STATES): the menu highlight on the popup, the sidebar
 *             selection on the sidebar, the ghost hover on the page and the
 *             panel, the outline hover over its rest fill. OKLab lightness
 *             differs by FLOOR.state (0.015) or more: main already sits at
 *             0.017-0.021 at the default settings (sidebar, outline, menu),
 *             so a 0.03 floor would fail the shipped look.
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

const FLOOR = { text: 4.5, graphic: 3, disabled: 2.5, step: 1.3, state: 0.015 } as const

type Entry = { cssVar: string; type: string; value: string; scope?: string }
const entries = manifest.entries as Entry[]
const colorEntries = entries.filter(e => e.type === 'color')
const colorVars = [...new Set(colorEntries.map(e => e.cssVar))].sort()
const has = (name: string) => colorVars.includes(name)

const themes = themeIds
const modes = ['light', 'dark'] as const
const brands = [undefined, 'blue', 'orange', 'green', 'pink', 'violet', 'rose'] as const
const surfacePalettes = [undefined, 'gray', 'mauve', 'slate', 'sage', 'olive', 'sand'] as const
const tints = Array.from({ length: 101 }, (_, i) => i)
const autoTints = Array.from({ length: 11 }, (_, i) => i * 10)
/* Tints between the whole steps: a custom property can carry any value, and a rule keyed to a
   tint threshold must not leave a band between two whole steps (the success switch at 60%). */
const fractionalTints = [0.5, 12.34, 33.33, 59.98, 60.02, 66.67, 87.65, 99.5]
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
/* Roles no component draws on the hover plate, so they are not measured there, by YZ's decision
   ("那 14 组不测", 2026-12-07), less the two status-success pairs: each over the page and over the
   panel, 12 pairs. A scan of the ui-react, inform, widgets and mdx recipes, the contracts, themes,
   Tailwind roles and className strings found none of them on --a63-surface-control-hover or on the
   outline hover fill (--a63-control-outline-hover-background, which carries only text-primary); the
   file dropzone mixes border-input with text-primary instead. --a63-status-success stays measured:
   CopyButton draws its copied check in it (copy-button.css) on a ghost Button, whose hover fill is
   the plate (button.css), and the check shows while the pointer is still on the button; the scan
   had missed it. Evidence: docs/design-system/audits/contrast-invariants.md, "Not on the hover plate". */
/* The sidebar's selected row is the same role, on the sidebar's own fill. */
const HOVER_PLATES = ['--a63-surface-control-hover', '--a63-surface-sidebar-selected']
const NOT_ON_HOVER_PLATE = [
  '--a63-text-info',
  '--a63-text-success',
  '--a63-text-warning',
  '--a63-status-info',
  '--a63-status-warning',
  '--a63-border-input',
]
const surfacesFor = (fg: string) =>
  (fg === '--a63-text-tertiary'
    ? SURFACES.filter(s => TERTIARY_SURFACES.includes(s))
    : SURFACES
  ).filter(s => !(HOVER_PLATES.includes(s) && NOT_ON_HOVER_PLATE.includes(fg)))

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
  '--a63-on-category-foreground':
    'a solid category fill deepened toward the media stage (on-category.browser.test.ts checks 80%)',
  '--a63-os-caption-foreground':
    'the window title bar, whatever surface the window draws (a caption glyph at rest, no fill)',
  '--a63-os-caption-close-foreground':
    'the close caption button on --a63-os-caption-close-hover-background (--a63-action-danger, paired as action-danger)',
  '--a63-on-media-foreground':
    'photos and video (media tokens; contrast.browser.test.ts checks the brand fade)',
  '--a63-on-media-muted-foreground':
    'a scrim, veil or on-media surface over a picture, drawn with plus-lighter (muted-blend.browser.test.ts)',
  '--a63-segment-card-foreground':
    'a card on the appearance panel tray, set by Aqua only to text-secondary on the control well',
  '--a63-segment-card-hover-foreground':
    'a hovered card on the same tray, set by Aqua only to text-primary',
  '--a63-segment-hover-foreground': 'a hovered segment on the segment track (a recipe pair)',
  '--a63-segment-subtle-foreground':
    'a selected subtle ToggleGroup item on its own fill, set by Aqua only (a recipe pair)',
  '--a63-weather-foreground':
    'the weather widget gradient image (muted-blend.browser.test.ts holds 4.5:1 on every tone)',
  '--a63-weather-muted-foreground':
    'the weather widget gradient image, drawn with plus-lighter (muted-blend.browser.test.ts checks every tone)',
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
/* A fill only some themes set: the recipes read it with this fallback, so it is measured as they do. */
const FILL_WITH_FALLBACK: Record<string, string> = {
  '--a63-segment-background': 'var(--a63-segment-background, var(--a63-control-well-background))',
  '--a63-menu-highlight-background':
    'var(--a63-menu-highlight-background, var(--a63-surface-control-hover))',
  '--a63-segment-card-selected-background':
    'var(--a63-segment-card-selected-background, var(--a63-surface-overlay))',
}
/* A foreground only some themes set, likewise. */
const FOREGROUND_WITH_FALLBACK: Record<string, string> = {
  '--a63-menu-highlight-foreground':
    'var(--a63-menu-highlight-foreground, var(--a63-text-primary))',
  '--a63-segment-card-selected-foreground':
    'var(--a63-segment-card-selected-foreground, var(--a63-text-primary))',
}
const FILLS = colorVars
  .filter(v => v.endsWith('-foreground'))
  .flatMap(fg => {
    const bg = fillOf(fg)
    if (!bg) return []
    const states = ['-hover', '-active', '-pressed'].map(s => `${bg}${s}`).filter(has)
    return [bg, ...states].map(fill => ({
      fg: FOREGROUND_WITH_FALLBACK[fg] ?? fg,
      bg: FILL_WITH_FALLBACK[fill] ?? fill,
      floor: floorFor(fg),
    }))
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
// Across two files, so the scan misses it: CopyButton's copied check (copy-button.css) on its
// ghost Button's hover fill (button.css), a graphic held at 3:1.
RECIPES.push({
  fg: 'var(--a63-status-success)',
  bg: 'var(--a63-surface-control-hover)',
  floor: FLOOR.graphic,
  source: 'copy-button.css .a63-CopyButton-check on button.css ghost hover',
})

/* State fills: a hover, highlight or selection fill must stay visibly apart from what it rests on,
   or the state vanishes. Each is composited over its host and compared with the host's own colour
   (or, for the outline button, with its rest fill on the same host), in OKLab lightness. */
interface StatePair {
  name: string
  fill: string
  rest: string
  host: string
}
const PLATE_FILL = 'var(--a63-surface-control-hover)'
const MENU_POPUP = 'var(--a63-menu-popup-background, var(--a63-surface-overlay))'
const STATES: StatePair[] = [
  {
    name: 'menu highlight on the menu popup',
    fill: 'var(--a63-menu-highlight-background, var(--a63-surface-control-hover))',
    rest: 'transparent',
    host: MENU_POPUP,
  },
  {
    name: 'sidebar selection on the sidebar',
    fill: 'var(--a63-surface-sidebar-selected)',
    rest: 'transparent',
    host: 'var(--a63-surface-sidebar)',
  },
  {
    name: 'ghost hover on the page',
    fill: PLATE_FILL,
    rest: 'transparent',
    host: 'var(--a63-surface-page)',
  },
  {
    name: 'ghost hover on the panel',
    fill: PLATE_FILL,
    rest: 'transparent',
    host: 'var(--a63-surface-panel)',
  },
  {
    name: 'outline hover over its rest fill, on the panel',
    fill: 'var(--a63-control-outline-hover-background)',
    rest: 'var(--a63-control-outline-background)',
    host: 'var(--a63-surface-panel)',
  },
  {
    name: 'outline hover over its rest fill, on the page',
    fill: 'var(--a63-control-outline-hover-background)',
    rest: 'var(--a63-control-outline-background)',
    host: 'var(--a63-surface-page)',
  },
]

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
      "the danger border on the hover plate under a wallpaper plate (light): the plate's hover fill steps 0.03 below the scope's own page tone, which is free, so it stays apart from the page, and the translucent danger border falls just under 3:1 on it",
    worst: '2.95 at aqua/light brand=auto surface=- tint=0% plate',
    pairs: {
      '--a63-border-danger on --a63-surface-control-hover over --a63-surface-page < 3:1': {
        contexts: 2,
        fingerprint: '92eb55fd',
        worst: 2.95,
      },
      '--a63-border-danger on --a63-surface-control-hover over --a63-surface-panel < 3:1': {
        contexts: 1,
        fingerprint: '3e809d6d',
        worst: 2.98,
      },
    },
  },
  {
    cause: '--a63-text-danger on the muted fill',
    worst: '4.47 at aqua/light brand=rose surface=- tint=99%',
    pairs: {
      '--a63-text-danger on --a63-surface-muted < 4.5:1': {
        contexts: 28,
        fingerprint: 'b3a6f3e5',
        worst: 4.47,
      },
      '--a63-text-danger on --a63-surface-recessed < 4.5:1': {
        contexts: 28,
        fingerprint: 'b3a6f3e5',
        worst: 4.47,
      },
      '--a63-text-danger on --a63-surface-sidebar < 4.5:1': {
        contexts: 28,
        fingerprint: 'b3a6f3e5',
        worst: 4.47,
      },
    },
  },
  {
    cause: '--a63-text-accent on the muted fill with a wallpaper ramp',
    worst: '4.26 at modern/light brand=auto(h120 s0.9) surface=- tint=100%',
    pairs: {
      '--a63-text-accent on --a63-surface-muted < 4.5:1': {
        contexts: 438,
        fingerprint: 'b5b2e415',
        worst: 4.26,
      },
      '--a63-text-accent on --a63-surface-recessed < 4.5:1': {
        contexts: 438,
        fingerprint: 'b5b2e415',
        worst: 4.26,
      },
      '--a63-text-accent on --a63-surface-sidebar < 4.5:1': {
        contexts: 438,
        fingerprint: 'b5b2e415',
        worst: 4.26,
      },
    },
  },
  {
    cause: 'the sky, fuchsia and red chips: -subtle-foreground on its own wash over the page',
    worst: '4.29 at modern/light brand=rose surface=- tint=98%',
    pairs: {
      '--a63-category-fuchsia-subtle-foreground on --a63-category-fuchsia-subtle over --a63-surface-page < 4.5:1':
        { contexts: 443, fingerprint: '71eb7c6b', worst: 4.41 },
      '--a63-category-red-subtle-foreground on --a63-category-red-subtle over --a63-surface-page < 4.5:1':
        { contexts: 345, fingerprint: 'c19e128b', worst: 4.45 },
      '--a63-category-sky-subtle-foreground on --a63-category-sky-subtle over --a63-surface-page < 4.5:1':
        { contexts: 912, fingerprint: 'fd61c1a1', worst: 4.29 },
    },
  },
  {
    cause: 'the accent selection: its foreground on its wash, with a wallpaper ramp or the plate',
    worst: '4.10 at modern/light brand=auto(h120 s0.9) surface=- tint=100%',
    pairs: {
      '--a63-selected-accent-foreground on --a63-selected-accent-background over --a63-surface-page < 4.5:1':
        { contexts: 1935, fingerprint: 'b139fe85', worst: 4.1 },
      '--a63-selected-accent-foreground on --a63-selected-accent-background over --a63-surface-panel < 4.5:1':
        { contexts: 1184, fingerprint: 'd26cb007', worst: 4.24 },
      'var(--a63-selected-accent-foreground) on var(--a63-selected-accent-background) over --a63-surface-page < 4.5:1':
        { contexts: 1935, fingerprint: 'b139fe85', worst: 4.1 },
      'var(--a63-selected-accent-foreground) on var(--a63-selected-accent-background) over --a63-surface-panel < 4.5:1':
        { contexts: 1184, fingerprint: 'd26cb007', worst: 4.24 },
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
/* OKLab lightness of an opaque colour. */
function oklabL({ r, g, b }: Rgb): number {
  const [lr, lg, lb] = [r, g, b].map(linear) as [number, number, number]
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s2 = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  return 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s2
}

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
  /* The plate palette's least favourable theme fills (THEME_SURFACES), where it has them. */
  themeSurfaces?: { light: number[]; dark: number[] }
  /* The same bound for each theme held apart from the shared one (THEME_SURFACES_APART). */
  themeSurfacesApart: Record<string, { light: number[]; dark: number[] }>
  /* The ramp the plate palette assumes when a plate has no accent (FALLBACK_RAMP). */
  fallbackRamp?: Array<{ step: number; rgb: number[] }>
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
const FULL = import.meta.env.VITE_CONTRAST_DOMAIN === 'full'
const inSample = (c: Context) => c.tint % (c.auto ? 50 : 10) === 0
const SAMPLE_SIZE = 4312 + 4368 + 88

function apply(c: Context, loaded: Loaded) {
  const el = root()
  el.setAttribute('data-a63-theme', c.theme)
  el.setAttribute('data-a63-mode', c.mode)
  // The OS chrome paints exist only under Windows, and the OS axis changes no other colour,
  // so every context is walked with Windows chrome to measure them too.
  el.setAttribute('data-a63-os', 'windows')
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
    'data-a63-os',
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
  const loaded: Loaded = { plate: false, themeSurfacesApart: {} }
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
    loaded.themeSurfaces = lib.THEME_SURFACES
    loaded.themeSurfacesApart = lib.THEME_SURFACES_APART
    loaded.fallbackRamp = lib.FALLBACK_RAMP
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

type Kind = 'surface' | 'text' | 'graphic' | 'fill' | 'recipe' | 'step' | 'state'
interface Finding {
  key: string
  kind: Kind
  fg: string
  failing: number[]
  worstRatio: number
  worst: string
}

let loaded: Loaded = { plate: false, themeSurfacesApart: {} }
let walked = 0
const findings = new Map<string, Finding>()
/* Contexts each foreground was measured in, by kind. */
const measured = new Map<string, Set<number>>()
/* The step on the light page at tint 0 with a built-in brand, for #506. */
const lightPageSteps: Array<{ where: string; step: number }> = []

/* Findings at the fractional tints, kept apart: their contexts are not in the domain. */
const fractionalFindings = new Map<string, Finding>()
let sink = findings
/* The least favourable theme fills, untinted: the darkest light one and the lightest dark one, over
   the themes that share a bound (key '') and in each theme with a bound of its own. */
const themeFills: Record<'light' | 'dark', Map<string, { lum: number; where: string }>> = {
  light: new Map(),
  dark: new Map(),
}

function note(key: string, kind: Kind, fg: string, index: number, ratio: number, where: string) {
  let f = sink.get(key)
  if (!f) {
    f = { key, kind, fg, failing: [], worstRatio: ratio, worst: where }
    sink.set(key, f)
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
    ...STATES.flatMap(p => [p.fill, p.rest, p.host]),
  ])
  const probes = [...expressions].map(expr => {
    const probe = document.createElement('i')
    probe.style.color = expr.startsWith('--') ? `var(${expr})` : expr
    host.append(probe)
    return [expr, probe] as const
  })
  document.body.replaceChildren(host)

  const contexts = domain(loaded).map((c, index) => ({ c, index, inDomain: true }))
  expect(contexts).toHaveLength(DOMAIN_SIZE)
  const main = FULL ? contexts : contexts.filter(({ c }) => inSample(c))
  const fractional: Context[] = []
  for (const tint of fractionalTints)
    for (const brand of brands)
      for (const surface of surfacePalettes)
        for (const theme of themes)
          for (const mode of modes) fractional.push({ theme, mode, brand, surface, tint })
  const extra = fractional.map((c, index) => ({ c, index, inDomain: false }))
  for (const { c, index, inDomain } of [...main, ...extra]) {
    apply(c, loaded)
    sink = inDomain ? findings : fractionalFindings
    if (inDomain) walked++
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
    if (inDomain && c.tint === 0 && !c.auto && !c.plate)
      for (const s of TERTIARY_SURFACES) {
        const rgb = value.get(s)
        if (!rgb) continue
        const lum = luminance(rgb)
        const m = c.mode as 'light' | 'dark'
        const group = c.theme in loaded.themeSurfacesApart ? c.theme : ''
        const now = themeFills[m].get(group)
        if (!now || (m === 'light' ? lum < now.lum : lum > now.lum))
          themeFills[m].set(group, { lum, where: `${where} ${s}` })
      }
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
    const measure = (kind: Kind, fg: string, bg: string, wcag: number) => {
      const floor = floorIn(c.theme, fg, wcag)
      const ink = get(kind, fg)
      if (!ink) return
      for (const [suffix, base] of bases(kind, bg)) {
        const id = `${kind} ${fg}`
        let seen = measured.get(id)
        if (!seen) measured.set(id, (seen = new Set()))
        if (inDomain) seen.add(index)
        const ratio = contrast(ink, base)
        if (ratio < floor)
          note(`${fg} on ${bg}${suffix} < ${floor}:1`, kind, fg, index, ratio, where)
      }
    }

    for (const fg of TEXT) for (const bg of surfacesFor(fg)) measure('text', fg, bg, FLOOR.text)
    for (const fg of GRAPHIC)
      for (const bg of surfacesFor(fg)) measure('graphic', fg, bg, FLOOR.graphic)
    for (const { fg, bg, floor } of FILLS) measure('fill', fg, bg, floor)
    for (const { fg, bg, floor } of RECIPES) measure('recipe', fg, bg, floor)
    for (const { name, fill, rest, host } of STATES) {
      const on = get('state', fill)
      const off = get('state', rest)
      const under = get('state', host)
      if (!on || !off || !under) continue
      const base = under.a >= OPAQUE || !page ? under : over(under, page)
      let seen = measured.get(`state ${name}`)
      if (!seen) measured.set(`state ${name}`, (seen = new Set()))
      if (inDomain) seen.add(index)
      const delta = Math.abs(oklabL(over(on, base)) - oklabL(over(off, base)))
      if (delta < FLOOR.state)
        note(`state ${name}: ΔL < ${FLOOR.state}`, 'state', name, index, delta, where)
    }

    const secondary = get('step', '--a63-text-secondary')
    const tertiary = get('step', '--a63-text-tertiary')
    if (!secondary || !tertiary) continue
    // Modern draws both roles in one grey, as shadcn does (shadcn-floor.ts).
    const stepFloor = c.theme === 'modern' ? SHADCN_FLOOR.step : FLOOR.step
    for (const bg of TERTIARY_SURFACES) {
      for (const [suffix, base] of bases('step', bg)) {
        const step = contrast(secondary, base) / contrast(tertiary, base)
        if (
          inDomain &&
          bg === '--a63-surface-page' &&
          c.mode === 'light' &&
          c.theme !== 'modern' &&
          c.tint === 0 &&
          !c.auto &&
          !c.plate
        )
          lightPageSteps.push({ where, step })
        if (step < stepFloor)
          note(
            `step --a63-text-secondary / --a63-text-tertiary on ${bg}${suffix} < ${stepFloor}`,
            'step',
            '--a63-text-tertiary',
            index,
            step,
            where
          )
      }
    }
  }
  sink = findings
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
   now, or got better, is reported too, so CAUSES stays true. A sample can't tell those,
   so it only reports a new pair, a worse ratio or more contexts than pinned. */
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
    const same = FULL
      ? f.failing.length === row.contexts && fingerprint(f.failing) === row.fingerprint
      : f.failing.length <= row.contexts
    if (worst < row.worst) out.push(`worse than pinned ${row.worst}: ${line}`)
    if (!same) out.push(`breaks in other contexts than pinned (${row.contexts}): ${line}`)
    if (FULL && exact && worst > row.worst)
      out.push(`better than pinned ${row.worst}, update: ${line}`)
  }
  if (FULL && exact)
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
      // A colour scope that declares no colour of its own: it only recomputes the fills from
      // their opacity. The walk is solid; a translucent fill shows whatever is behind it, so
      // the panel axis test measures text on it over the page (personalization-axes).
      panel: [],
      // Moves only the control well, and only on a marked container. The walk is on base;
      // ground.browser.test.ts measures the labels on the muted value.
      ground: ['base', 'muted', 'sidebar'],
      // The OS chrome paints (caption buttons, taskbar) are declared under Windows only; every
      // context is walked with it set, which changes no other colour.
      os: ['windows'],
    })
    expect(loaded.plate, 'the plate fixture loads').toBe(true)
    expect(loaded.autoRamp, 'the auto ramp loads').toBeTypeOf('function')
    expect(walked).toBe(FULL ? DOMAIN_SIZE : SAMPLE_SIZE)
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
      '--a63-surface-sidebar-selected',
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
      ...STATES.map(p => ['state', p.name] as [Kind, string]),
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
        p.bg === 'var(--a63-segment-background, var(--a63-control-well-background))'
    )
    // The generated hover rule leaves out a disabled and a pressed item, in whichever order.
    expect(hover?.source).toMatch(/toggle-group\.css .*:hover/)
    expect(hover?.source).toContain(':not([data-disabled])')
    expect(hover?.source).toContain(':not([data-pressed])')
    expect(hover?.floor).toBe(FLOOR.text)
  })

  it('pairs every foreground with its fill, or says where it sits', () => {
    const unpaired = colorVars.filter(v => v.endsWith('-foreground') && !fillOf(v)).sort()
    expect(unpaired).toEqual(Object.keys(UNPAIRED).sort())
  })
})

describe('contrast invariants: every role meets its floor', () => {
  for (const kind of ['text', 'graphic', 'fill', 'recipe', 'step', 'state'] as const) {
    it(`${kind} pairs hold across the domain, apart from the pinned causes`, () => {
      const out = drift(f => f.kind === kind, kind)
      expect(out, out.join('\n')).toEqual([])
    })
  }

  it('holds at tints between the whole steps, apart from the pinned causes', () => {
    // A finding here must be a pinned pair. Between two whole steps a pinned pair may dip a
    // little below its pinned worst (the ratio is interpolated), but not by more than 0.05.
    const out = [...fractionalFindings.values()]
      .filter(f => {
        const row = pinned.get(f.key)
        return !row || f.worstRatio < row.worst - 0.05
      })
      .map(describeFinding)
    expect(out, out.join('\n')).toEqual([])
  })

  it("bounds the theme fills with the plate palette's least favourable fills", () => {
    // The plate picks its secondary and tertiary text against THEME_SURFACES; a theme fill
    // past them (a darker light fill, a lighter dark one) would undercut that text.
    expect(loaded.themeSurfaces).toBeDefined()
    const rgb = ([r = 0, g = 0, b = 0]: number[]) => ({ r, g, b, a: 1 })
    for (const [group, bound] of [
      ['', loaded.themeSurfaces!] as const,
      ...Object.entries(loaded.themeSurfacesApart),
    ]) {
      const light = themeFills.light.get(group)!
      const dark = themeFills.dark.get(group)!
      expect(light.lum, light.where).toBeGreaterThanOrEqual(luminance(rgb(bound.light)) - 1e-4)
      expect(dark.lum, dark.where).toBeLessThanOrEqual(luminance(rgb(bound.dark)) + 1e-4)
    }
  })

  it("matches the plate palette's fallback ramp to the blue ramp the brand falls back to", () => {
    // A plate with no accent leaves --color-auto-* unset, so --a63-brand-* falls back to blue;
    // the plate palette checks its text after the tint mix toward that ramp.
    expect(loaded.fallbackRamp).toBeDefined()
    const probe = document.createElement('i')
    document.body.append(probe)
    const actual = loaded.fallbackRamp!.map(({ step }) => {
      probe.style.color = `var(--color-brand-blue-${step})`
      const { r, g, b } = parse(getComputedStyle(probe).color)
      return { step, rgb: [r, g, b] }
    })
    probe.remove()
    expect(actual).toEqual(loaded.fallbackRamp)
  })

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
    // 3 themes x 7 brands x 7 surface palettes. Modern draws both in one grey (shadcn-floor.ts).
    expect(lightPageSteps).toHaveLength(147)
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
