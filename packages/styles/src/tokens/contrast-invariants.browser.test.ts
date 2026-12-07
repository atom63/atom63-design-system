import { beforeAll, describe, expect, it } from 'vitest'
import manifest from '../../generated/atom63.tokens.json'
import { root } from '../test/apply-styles'

/*
 * Contrast invariants: every text and graphic role meets its floor on everything
 * it may sit on, in every combination of the axes that change colour.
 *
 * contrast.browser.test.ts checks hand-picked pairs. This file derives the pairs
 * from the token manifest (generated/atom63.tokens.json) and walks the whole domain.
 *
 * Domain (2000 contexts):
 *   theme (modern, aqua, retro, terminal) x mode (light, dark)
 *   x brand (none, b1-b6) x surface palette (none, n1-n6)
 *   x --a63-surface-tint (0, 25, 50, 75, 100%)          = 1960
 *   plus a plate scope (data-a63-plate with brand auto, the plate-scope test's
 *   fixture palette) x theme x mode x tint                =   40
 * The colour axes are the data-a63-* attributes in the scopes of the manifest's
 * colour declarations; the first test fails when a new axis or value appears.
 * Brand `auto` without a plate falls back to b1, so it is walked inside the plate
 * scope only. The tint is a slider; the five stops sample it.
 *
 * Pairs (each resolved and measured in every context):
 *   surfaces  every --a63-surface-* colour token that paints an opaque fill in
 *             that context (page, panel, overlay, muted, control, control-hover,
 *             sidebar, recessed; the gloss, highlight and texture tokens are not
 *             fills and drop out).
 *   text      every --a63-text-* token on every surface: 4.5:1.
 *   graphic   every --a63-border-* token, --a63-focus-ring and every status
 *             accent --a63-status-<name> on every surface: 3:1 (WCAG 1.4.11).
 *             Exempt as decorative, per their docs: --a63-border-subtle
 *             ("hairlines between and around surfaces", public-tier.json) and
 *             --a63-border-control ("decorative edges keep --a63-border-control",
 *             semantics.css).
 *   fill      every <x>-foreground token on its fill, <x> or <x>-background:
 *             4.5:1, or 2.5:1 for a disabled label. A translucent fill (a wash,
 *             a selection) is composited over the page and over the panel.
 *             Foregrounds with no fill token are listed in UNPAIRED with where
 *             they sit; a new one fails the second test.
 *   step      text-secondary keeps a clear step above text-tertiary on every
 *             surface: its contrast over tertiary's is 1.3 or more (the
 *             placeholder step in contrast.browser.test.ts; #506 moved it from
 *             1.14 to about 1.43 on the light page).
 * A translucent foreground (a border mixed toward transparent) is composited
 * over the surface it is measured on.
 *
 * Counterexamples are not fixed here (a colour change is YZ's call). Each is a
 * COUNTEREXAMPLES row and an it.todo; the walk fails when a pair breaks in more
 * contexts than its row says, or a new pair breaks. The report is
 * docs/design-system/audits/contrast-invariants.md.
 */

const FLOOR = { text: 4.5, graphic: 3, disabled: 2.5, step: 1.3 } as const

type Entry = { cssVar: string; type: string; scope?: string }
const entries = manifest.entries as Entry[]
const colorVars = [...new Set(entries.filter(e => e.type === 'color').map(e => e.cssVar))].sort()
const has = (name: string) => colorVars.includes(name)

const themes = ['modern', 'aqua', 'retro', 'terminal'] as const
const modes = ['light', 'dark'] as const
const brands = [undefined, 'b1', 'b2', 'b3', 'b4', 'b5', 'b6'] as const
const surfacePalettes = [undefined, 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'] as const
const tints = ['0%', '25%', '50%', '75%', '100%'] as const
const PLATE = 'contrast-plate'

const DECORATIVE = ['--a63-border-subtle', '--a63-border-control']
const TEXT = colorVars.filter(v => v.startsWith('--a63-text-'))
const GRAPHIC = colorVars.filter(
  v =>
    !DECORATIVE.includes(v) &&
    (v.startsWith('--a63-border-') || v === '--a63-focus-ring' || /^--a63-status-[a-z]+$/.test(v))
)
const SURFACES = colorVars.filter(v => v.startsWith('--a63-surface-'))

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
  '--a63-message-incoming-foreground': 'the incoming chat bubble, a theme surface',
  '--a63-on-media-foreground':
    'photos and video (media tokens; contrast.browser.test.ts checks the brand fade)',
  '--a63-segment-hover-foreground': 'a hovered segment on the segment track',
  '--a63-weather-foreground': 'the weather widget gradient image',
  '--a63-weather-muted-foreground': 'the weather widget gradient image',
  '--a63-widget-foreground': 'the widget card background image or colour',
}

function fillOf(foreground: string): string | undefined {
  const base = foreground.slice(0, -'-foreground'.length)
  return [base, `${base}-background`].find(has)
}
const FILLS = colorVars
  .filter(v => v.endsWith('-foreground'))
  .flatMap(fg => {
    const bg = fillOf(fg)
    return bg ? [{ fg, bg }] : []
  })

/* Known counterexamples: pair, floor, the number of contexts it breaks in and the
   worst one. Measured on this commit; see the report for the table. */
interface Counterexample {
  kind: Kind
  key: string
  contexts: number
  worst: string
}
const COUNTEREXAMPLES: Counterexample[] = [
  {
    kind: 'text',
    key: '--a63-text-danger on --a63-surface-muted < 4.5:1',
    contexts: 28,
    worst: '4.47:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'text',
    key: '--a63-text-danger on --a63-surface-recessed < 4.5:1',
    contexts: 28,
    worst: '4.47:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'text',
    key: '--a63-text-danger on --a63-surface-sidebar < 4.5:1',
    contexts: 28,
    worst: '4.47:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'text',
    key: '--a63-text-primary on --a63-surface-muted < 4.5:1',
    contexts: 21,
    worst: '3.91:1 at terminal/dark brand=b3 surface=- tint=100%',
  },
  {
    kind: 'text',
    key: '--a63-text-primary on --a63-surface-overlay < 4.5:1',
    contexts: 55,
    worst: '3.91:1 at terminal/dark brand=b3 surface=- tint=100%',
  },
  {
    kind: 'text',
    key: '--a63-text-tertiary on --a63-surface-overlay < 4.5:1',
    contexts: 164,
    worst: '4.22:1 at modern/dark brand=- surface=n6 tint=0%',
  },
  {
    kind: 'text',
    key: '--a63-text-tertiary on --a63-surface-page < 4.5:1',
    contexts: 3,
    worst: '4.36:1 at modern/light brand=auto surface=- tint=0% plate',
  },
  {
    kind: 'graphic',
    key: '--a63-border-danger on --a63-surface-muted < 3:1',
    contexts: 616,
    worst: '2.61:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-border-danger on --a63-surface-page < 3:1',
    contexts: 104,
    worst: '2.90:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-border-danger on --a63-surface-recessed < 3:1',
    contexts: 616,
    worst: '2.61:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-border-danger on --a63-surface-sidebar < 3:1',
    contexts: 616,
    worst: '2.61:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-border-input on --a63-surface-control < 3:1',
    contexts: 63,
    worst: '2.72:1 at modern/light brand=b3 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-border-input on --a63-surface-muted < 3:1',
    contexts: 343,
    worst: '2.28:1 at modern/light brand=b2 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-border-input on --a63-surface-overlay < 3:1',
    contexts: 304,
    worst: '2.72:1 at modern/light brand=b3 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-border-input on --a63-surface-page < 3:1',
    contexts: 105,
    worst: '2.51:1 at aqua/light brand=b3 surface=n4 tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-border-input on --a63-surface-panel < 3:1',
    contexts: 80,
    worst: '2.61:1 at aqua/light brand=b3 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-border-input on --a63-surface-recessed < 3:1',
    contexts: 273,
    worst: '2.28:1 at modern/light brand=b2 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-border-input on --a63-surface-sidebar < 3:1',
    contexts: 273,
    worst: '2.28:1 at modern/light brand=b2 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-status-success on --a63-surface-muted < 3:1',
    contexts: 172,
    worst: '2.78:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-status-success on --a63-surface-recessed < 3:1',
    contexts: 172,
    worst: '2.78:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-status-success on --a63-surface-sidebar < 3:1',
    contexts: 172,
    worst: '2.78:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-status-warning on --a63-surface-muted < 3:1',
    contexts: 540,
    worst: '2.53:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-status-warning on --a63-surface-recessed < 3:1',
    contexts: 540,
    worst: '2.53:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'graphic',
    key: '--a63-status-warning on --a63-surface-sidebar < 3:1',
    contexts: 540,
    worst: '2.53:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'fill',
    key: '--a63-action-disabled-foreground on --a63-action-disabled-background < 2.5:1',
    contexts: 156,
    worst: '2.32:1 at modern/light brand=b6 surface=n2 tint=100%',
  },
  {
    kind: 'fill',
    key: '--a63-category-fuchsia-subtle-foreground on --a63-category-fuchsia-subtle over --a63-surface-page < 4.5:1',
    contexts: 48,
    worst: '4.41:1 at modern/light brand=auto surface=- tint=0% plate',
  },
  {
    kind: 'fill',
    key: '--a63-category-red-subtle-foreground on --a63-category-red-subtle over --a63-surface-page < 4.5:1',
    contexts: 34,
    worst: '4.45:1 at modern/light brand=auto surface=- tint=0% plate',
  },
  {
    kind: 'fill',
    key: '--a63-category-sky-subtle-foreground on --a63-category-sky-subtle over --a63-surface-page < 4.5:1',
    contexts: 104,
    worst: '4.29:1 at modern/light brand=b6 surface=- tint=100%',
  },
  {
    kind: 'fill',
    key: '--a63-selected-accent-foreground on --a63-selected-accent-background over --a63-surface-page < 4.5:1',
    contexts: 30,
    worst: '4.43:1 at modern/light brand=auto surface=- tint=0% plate',
  },
  {
    kind: 'fill',
    key: '--a63-selected-foreground on --a63-selected-background < 4.5:1',
    contexts: 21,
    worst: '3.91:1 at terminal/dark brand=b3 surface=- tint=100%',
  },
  {
    kind: 'step',
    key: 'step --a63-text-secondary / --a63-text-tertiary on --a63-surface-control < 1.3',
    contexts: 312,
    worst: '0.95:1 at terminal/light brand=auto surface=- tint=0% plate',
  },
  {
    kind: 'step',
    key: 'step --a63-text-secondary / --a63-text-tertiary on --a63-surface-muted < 1.3',
    contexts: 312,
    worst: '0.95:1 at terminal/light brand=auto surface=- tint=75% plate',
  },
  {
    kind: 'step',
    key: 'step --a63-text-secondary / --a63-text-tertiary on --a63-surface-overlay < 1.3',
    contexts: 312,
    worst: '0.95:1 at terminal/light brand=auto surface=- tint=0% plate',
  },
  {
    kind: 'step',
    key: 'step --a63-text-secondary / --a63-text-tertiary on --a63-surface-page < 1.3',
    contexts: 312,
    worst: '0.95:1 at terminal/light brand=auto surface=- tint=0% plate',
  },
  {
    kind: 'step',
    key: 'step --a63-text-secondary / --a63-text-tertiary on --a63-surface-panel < 1.3',
    contexts: 312,
    worst: '0.95:1 at terminal/light brand=auto surface=- tint=0% plate',
  },
  {
    kind: 'step',
    key: 'step --a63-text-secondary / --a63-text-tertiary on --a63-surface-recessed < 1.3',
    contexts: 312,
    worst: '0.95:1 at terminal/light brand=auto surface=- tint=75% plate',
  },
  {
    kind: 'step',
    key: 'step --a63-text-secondary / --a63-text-tertiary on --a63-surface-sidebar < 1.3',
    contexts: 312,
    worst: '0.95:1 at terminal/light brand=auto surface=- tint=75% plate',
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
  tint: string
  plate?: boolean
}
const label = (c: Context) =>
  `${c.theme}/${c.mode} brand=${c.brand ?? '-'} surface=${c.surface ?? '-'} tint=${c.tint}${c.plate ? ' plate' : ''}`

function domain(withPlate: boolean): Context[] {
  const out: Context[] = []
  for (const tint of tints)
    for (const brand of brands)
      for (const surface of surfacePalettes)
        for (const theme of themes)
          for (const mode of modes) out.push({ theme, mode, brand, surface, tint })
  if (withPlate)
    for (const tint of tints)
      for (const theme of themes)
        for (const mode of modes) out.push({ theme, mode, brand: 'auto', tint, plate: true })
  return out
}

function apply(c: Context) {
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
  el.style.setProperty('--a63-surface-tint', c.tint)
}

function reset() {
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
  document.body.replaceChildren()
}

/* The plate-scope test's fixture: a light sky, a dark ink band and a red accent.
   Loaded at run time so the rest of the file runs on commits that predate plates. */
async function mountPlate(): Promise<boolean> {
  try {
    const url = new URL('../../../../scripts/design-system/lib/plate-palette.mjs', import.meta.url)
      .href
    const lib = await import(/* @vite-ignore */ url)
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
    return true
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------

type Kind = 'text' | 'graphic' | 'fill' | 'step'
interface Finding {
  key: string
  kind: Kind
  fg: string
  contexts: number
  worstRatio: number
  worst: string
  /** Contexts per theme/mode, for the report. */
  by: Record<string, number>
}

const SENTINEL = 'rgb(1, 2, 3)'
let plateLoaded = false
let walked = 0
const findings = new Map<string, Finding>()

function note(key: string, kind: Kind, fg: string, ratio: number, where: string) {
  let f = findings.get(key)
  if (!f) {
    f = { key, kind, fg, contexts: 0, worstRatio: ratio, worst: where, by: {} }
    findings.set(key, f)
  }
  f.contexts++
  if (ratio < f.worstRatio) Object.assign(f, { worstRatio: ratio, worst: where })
  const themeMode = where.split(' ')[0]!
  f.by[themeMode] = (f.by[themeMode] ?? 0) + 1
}

/* One walk over the domain measures every pair; each test reads its share. */
beforeAll(async () => {
  plateLoaded = await mountPlate()
  const host = document.createElement('div')
  host.style.color = SENTINEL
  const probes = colorVars.map(v => {
    const probe = document.createElement('i')
    probe.style.color = `var(${v})`
    host.append(probe)
    return [v, probe] as const
  })
  document.body.replaceChildren(host)

  for (const c of domain(plateLoaded)) {
    apply(c)
    walked++
    const where = label(c)
    const value = new Map<string, Rgb>()
    for (const [v, probe] of probes) {
      const css = getComputedStyle(probe).color
      if (css !== SENTINEL) value.set(v, parse(css))
    }
    const surfaces = SURFACES.filter(s => (value.get(s)?.a ?? 0) >= OPAQUE)
    const page = value.get('--a63-surface-page')!
    const panel = value.get('--a63-surface-panel')!
    /* A role that does not resolve to a colour is a finding of its own. */
    const get = (kind: Kind, v: string) => {
      const rgb = value.get(v)
      if (!rgb) note(`${v} does not resolve to a colour`, kind, v, 0, where)
      return rgb
    }

    const measure = (kind: Kind, fg: string, bg: string, floor: number) => {
      const fill = get(kind, bg)
      const ink = get(kind, fg)
      if (!fill || !ink) return
      const bases: Array<[string, Rgb]> =
        fill.a >= OPAQUE
          ? [['', fill]]
          : [
              [' over --a63-surface-page', over(fill, page)],
              [' over --a63-surface-panel', over(fill, panel)],
            ]
      for (const [suffix, base] of bases) {
        const ratio = contrast(ink, base)
        if (ratio < floor) note(`${fg} on ${bg}${suffix} < ${floor}:1`, kind, fg, ratio, where)
      }
    }

    for (const fg of TEXT) for (const bg of surfaces) measure('text', fg, bg, FLOOR.text)
    for (const fg of GRAPHIC) for (const bg of surfaces) measure('graphic', fg, bg, FLOOR.graphic)
    for (const { fg, bg } of FILLS)
      measure('fill', fg, bg, fg.includes('disabled') ? FLOOR.disabled : FLOOR.text)
    for (const bg of surfaces) {
      const step =
        contrast(value.get('--a63-text-secondary')!, value.get(bg)!) /
        contrast(value.get('--a63-text-tertiary')!, value.get(bg)!)
      if (step < FLOOR.step)
        note(
          `step --a63-text-secondary / --a63-text-tertiary on ${bg} < ${FLOOR.step}`,
          'step',
          '--a63-text-tertiary',
          step,
          where
        )
    }
  }
  reset()
  document.head.querySelector('style[data-contrast-plate]')?.remove()
}, 120_000)

const known = new Map(COUNTEREXAMPLES.map(c => [c.key, c]))

/* Findings in `select` beyond what COUNTEREXAMPLES records. With `exact`, a
   recorded row that now breaks in fewer contexts is reported too, so the todo
   list stays true. */
function unexpected(select: (f: Finding) => boolean, exact: boolean, rows = COUNTEREXAMPLES) {
  const out: string[] = []
  const seen = new Set<string>()
  for (const f of [...findings.values()].filter(select)) {
    seen.add(f.key)
    const row = known.get(f.key)
    const line = `${f.key}: ${f.contexts} contexts, worst ${f.worstRatio.toFixed(2)} at ${f.worst} ${JSON.stringify(f.by)}`
    if (!row) out.push(`new: ${line}`)
    else if (f.contexts > row.contexts) out.push(`more than recorded (${row.contexts}): ${line}`)
    else if (exact && f.contexts < row.contexts)
      out.push(`fewer than recorded (${row.contexts}), update the row: ${line}`)
  }
  if (exact)
    for (const row of rows)
      if (!seen.has(row.key)) out.push(`recorded but holds now, remove the row: ${row.key}`)
  return out
}

describe('contrast invariants: the domain', () => {
  it('walks every colour axis the manifest declares', () => {
    const axes: Record<string, Set<string>> = {}
    for (const e of entries) {
      if (e.type !== 'color') continue
      for (const [, axis, value] of (e.scope ?? '').matchAll(
        /data-a63-([a-z-]+)(?:=["']?([a-z0-9-]+))?/g
      ))
        (axes[axis!] ??= new Set()).add(value ?? '')
    }
    const walkedAxes = {
      brand: ['', ...brands.filter(Boolean), 'auto'],
      mode: ['', ...modes],
      surface: ['', ...surfacePalettes.filter(Boolean)],
      theme: [...themes],
    }
    const declared = Object.fromEntries(
      Object.entries(axes).map(([axis, values]) => [axis, [...values].filter(Boolean).sort()])
    )
    const expected = Object.fromEntries(
      Object.entries(walkedAxes).map(([axis, values]) => [axis, values.filter(Boolean).sort()])
    )
    expect(declared).toEqual(expected)
    expect(plateLoaded, 'the plate fixture loads').toBe(true)
    expect(walked).toBe(2000)
  })

  it('pairs every foreground with its fill, or says where it sits', () => {
    const unpaired = colorVars.filter(v => v.endsWith('-foreground') && !fillOf(v)).sort()
    expect(unpaired).toEqual(Object.keys(UNPAIRED).sort())
  })
})

describe('contrast invariants: every role meets its floor', () => {
  for (const kind of ['text', 'graphic', 'fill', 'step'] as const) {
    it(`${kind} pairs hold across the domain, apart from the recorded counterexamples`, () => {
      const rows = COUNTEREXAMPLES.filter(c => c.kind === kind)
      const out = unexpected(f => f.kind === kind, true, rows)
      expect(out, out.join('\n')).toEqual([])
    })
  }

  for (const c of COUNTEREXAMPLES)
    it.todo(`counterexample: ${c.key}, in ${c.contexts} of 2000 contexts; worst ${c.worst}`)
})

describe('replays #332 (a5e997ec): secondary and tertiary text on tinted surfaces', () => {
  it('keeps text-secondary and text-tertiary at 4.5:1 on every surface at every tint', () => {
    const roles = ['--a63-text-secondary', '--a63-text-tertiary']
    const out = unexpected(f => f.kind === 'text' && roles.includes(f.fg), false)
    expect(out, out.join('\n')).toEqual([])
  })
})

describe('replays #145 (8087c69b): focus ring against the control and the page', () => {
  it('keeps the focus ring at 3:1 on every surface, brand, theme and mode', () => {
    const out = unexpected(f => f.kind === 'graphic' && f.fg === '--a63-focus-ring', false)
    expect(out, out.join('\n')).toEqual([])
  })
})

describe('replays #506 (75848f50): light text-secondary a clear step above tertiary', () => {
  it('keeps text-secondary a 1.3 step above text-tertiary on every surface', () => {
    const out = unexpected(f => f.kind === 'step' && f.fg === '--a63-text-tertiary', false)
    expect(out, out.join('\n')).toEqual([])
  })
})
