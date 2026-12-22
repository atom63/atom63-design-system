/**
 * Review sheets: the golden cells of `packages/design` (`generated/<name>.cells.json`) drawn as
 * plain Figma frames, one board per look, so a person can review the system's look in Figma and
 * leave comments on a cell. Figma is a projection here (ADR 0010): every value comes from the
 * cells table, nothing is read back, and the frames are not Figma components.
 *
 * This file runs in Node. It turns each cell into a renderer-neutral box tree (`Box`) through a
 * small drawer per component, the Figma "binding" of that component's parts. The few values a
 * drawer needs that the cells do not hold (fonts, a track formula from the native stylesheet) are
 * listed in `NOT_IN_CELLS` and printed on the sheet, so they read as source gaps, not as facts.
 */
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { cellIn } from '../../../packages/design/lib/recipe.mjs'
import { bindTile, cellTokens, variableIndex } from './bindings.mjs'
import { evalAs, splitTop, toRgba } from './css.mjs'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const generated = path.join(repo, 'packages/design/generated')

/** The components drawn first, in sheet order: the ones with a layout of their own, then parts. */
const ORDERED = [
  'button',
  'badge',
  'switch',
  'radio',
  'accordion',
  'alert',
  'amount',
  'chat-message',
  'destination-link',
  'empty',
  'field',
  'load-more-trigger',
  'message',
  'page-title',
  'progress',
  'segmented-control',
  'select',
  'skeleton',
  'slider',
  'steps',
  'tab-bar',
  'tabs',
  'toggle',
  'alert-dialog',
  'avatar',
  'calendar',
  'card',
  'carousel',
  'dialog',
  'dropdown-menu',
  'input',
  'item',
  'search-field',
  'textarea',
  'toaster',
  'toggle-group',
  'app-view',
  'breadcrumb',
  'chat-composer',
  'chat-conversation',
  'chat-steps',
  'chat-suggestions',
  'chat-typing-indicator',
  'collapsible',
  'command',
  'kbd',
  'label',
  'property-row',
  'scroll-area',
]

/** Every component with a cells table; one without a layout of its own is drawn by `parts`. */
export const SHEETS = [
  ...ORDERED,
  ...readdirSync(generated)
    .filter(f => f.endsWith('.cells.json'))
    .map(f => f.slice(0, -'.cells.json'.length))
    .filter(name => !ORDERED.includes(name))
    .sort(),
]

/** Values a drawer uses that the cells table does not carry, per component. */
export const NOT_IN_CELLS = {
  button: [
    'label font family: Geist, Geist Mono in terminal (--a63-control-font-family, native CSS)',
    'label font weight 500 (--a63-control-font-weight, native CSS)',
    'icon glyph: a placeholder circle at slot:icon-size',
    'highlight panel geometry: top 2px, side inset min(9%, radius × 0.75), 42% tall, radius less 2px; icon sizes full width, 52% tall (button.css ::after)',
  ],
  badge: ['font family: Geist, Geist Mono in terminal'],
  switch: [
    'track size: thumb × (1 + aspect) + 6 by thumb + 6, 1px border, 2px padding (switch.native.css)',
    'thumb shadow and stretch origin',
  ],
  radio: ['1px border width (native CSS)'],
}
/** What every drawer after the first four adds itself: the layout and the sample text. */
const DRAWN =
  'layout, sample text and placeholder icons are the drawer’s; colours, sizes, radii and type come from the cells'
/** The components drawn part by part, until a layout of their own is written (see `parts`). */
const GENERIC =
  'drawn part by part: each part is a labelled box in a column, so the layout is the drawer’s; fills, edges, corners, heights, padding and type come from the cells'
const EXTRA = {
  checkbox: ['the check and dash glyphs are text; the box’s 1px border width (native CSS)'],
  amount: ['text colour: inherited from the page, not in the cells'],
  slider: [
    'thumb fill white with an indicator-coloured border (thumb colours are not in the cells)',
  ],
  skeleton: ['sizes of the block, text and circle samples'],
  dialog: [
    'width at max-width',
    'backdrop padding 24px',
    'close button inset 12px',
    'footer buttons: dashed placeholders (Button has its own sheet)',
  ],
  'alert-dialog': [
    'width at max-width',
    'backdrop padding 24px',
    'footer buttons: dashed placeholders (Button has its own sheet)',
  ],
  input: ['width 240px'],
  textarea: ['width 240px'],
  'search-field': [
    'composes Input: drawn from input.cells.json, with a search icon and a clear button',
    'width 240px',
  ],
  'toggle-group': ['item height 32px and padding 12px', 'separators between segmented items'],
  carousel: ['gap 8px between the buttons and the dots', 'the picture behind on-media dots'],
  avatar: ['initials, and a photo colour for loaded', 'the unseen ring’s gradient (dashed here)'],
  item: ['width 320px', 'media box 40px (32px for icon) with an 8px radius'],
  card: ['width 280px', 'media height 120px (200px for overlay)'],
  calendar: ['nav button 28px', 'the neighbouring days show the rest cell'],
  'dropdown-menu': ['width 200px', 'item radius (native CSS)'],
  toaster: [
    'default toast padding 16px by 12px and gap 12px',
    'width 320px',
    'close button 20px at the corner',
    'the action button’s colours (Button has its own sheet)',
  ],
}

/**
 * A component with no recipe of its own that composes another (SearchField is an InputGroup):
 * its sheet draws the composed component's cells.
 */
export const COMPOSES = { 'search-field': 'input' }
export const tableOf = name => COMPOSES[name] ?? name

export function loadTable(name) {
  return JSON.parse(readFileSync(path.join(generated, `${tableOf(name)}.cells.json`), 'utf8'))
}

const px = value => {
  if (value === undefined || value === null) return undefined
  const m = /^(-?[\d.]+)px$/.exec(String(value).trim())
  return m ? Number(m[1]) : undefined
}
const num = value => (value === undefined ? undefined : Number(value))

/** A CSS colour as Figma's sRGB 0–1 with alpha, rounded; undefined for none or unparsable. */
function evalRgba(text) {
  if (!text || text === 'none') return undefined
  try {
    const { r, g, b, a } = toRgba(evalAs('COLOR', text))
    const q = v => Math.round(v * 10000) / 10000
    return [q(r), q(g), q(b), q(a)]
  } catch {
    return undefined
  }
}

const colors = new Map()
/** `evalRgba`, remembered: the binding asks about the same few hundred values for every tile. */
export function rgba(text) {
  if (!colors.has(text)) colors.set(text, evalRgba(text))
  return colors.get(text)?.slice()
}
const round4 = v => Math.round(v * 10000) / 10000

/** Gradient stops as [position 0–1, r, g, b, a]; a stop without a position is spaced evenly. */
function stops(parts) {
  const out = parts.map(part => {
    const words = splitTop(part, ' ')
    const last = words.at(-1)
    const pos = /%$/.test(last) && words.length > 1 ? Number(last.slice(0, -1)) / 100 : undefined
    const color = rgba(pos === undefined ? part : words.slice(0, -1).join(' '))
    return color && { pos, color }
  })
  if (out.some(s => !s)) return undefined
  if (out[0].pos === undefined) out[0].pos = 0
  if (out.at(-1).pos === undefined) out.at(-1).pos = 1
  for (let i = 1; i < out.length - 1; i++)
    if (out[i].pos === undefined) {
      const next = out.findIndex((s, j) => j > i && s.pos !== undefined)
      out[i].pos = out[i - 1].pos + (out[next].pos - out[i - 1].pos) / (next - i + 1)
    }
  return out.map(s => [round4(s.pos), ...s.color])
}

const SIDES = { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270 }

/**
 * A CSS `background-image` as Figma gradient layers, topmost first: `{ t: 'L' | 'R', m, st }`
 * with `m` Figma's gradientTransform (layer space to gradient space) and `st` the stops. `none`
 * is an empty list; a form the sheet can't draw (conic, sized circles, images) is undefined.
 */
export function gradients(text) {
  if (!text || text === 'none') return []
  const layers = []
  for (const layer of splitTop(text)) {
    const m = /^(linear|radial)-gradient\((.*)\)$/s.exec(layer)
    if (!m) return undefined
    const args = splitTop(m[2])
    if (m[1] === 'linear') {
      const deg = /^(-?[\d.]+)deg$/.exec(args[0])
      const angle = deg ? Number(deg[1]) : SIDES[args[0]]
      const st = stops(angle === undefined ? args : args.slice(1))
      if (!st) return undefined
      const a = ((angle ?? 180) * Math.PI) / 180
      const [s, c] = [Math.sin(a), Math.cos(a)]
      // Along the gradient line (sin a, -cos a) from the centre, as CSS measures it.
      layers.push({
        t: 'L',
        m: [
          [round4(s), round4(-c), round4(0.5 - 0.5 * s + 0.5 * c)],
          [round4(c), round4(s), round4(0.5 - 0.5 * c - 0.5 * s)],
        ],
        st,
      })
    } else {
      const shape = /^([\d.]+)% ([\d.]+)% at (-?[\d.]+)% (-?[\d.]+)%$/.exec(args[0])
      const st = shape && stops(args.slice(1))
      if (!st) return undefined
      const [rx, ry, cx, cy] = shape.slice(1).map(v => Number(v) / 100)
      layers.push({
        t: 'R',
        m: [
          [round4(1 / (2 * rx)), 0, round4(0.5 - cx / (2 * rx))],
          [0, round4(1 / (2 * ry)), round4(0.5 - cy / (2 * ry))],
        ],
        st,
      })
    }
  }
  return layers
}

/** A press transform: `translateY(1px)` as `{ ty: 1 }`, `scale(0.97)` as `{ sc: 0.97 }`. */
export function press(text) {
  if (!text || text === 'none') return {}
  const out = {}
  for (const op of splitTop(text, ' ')) {
    const m = /^(translateY|scale)\((-?[\d.]+)(px)?\)$/.exec(op)
    if (!m) continue
    if (m[1] === 'translateY') out.ty = Number(m[2])
    else out.sc = Number(m[2])
  }
  return out
}

/** The theme and mode a look names (`aqua/blue/dark`). */
const lookParts = look => {
  const [theme, brand, mode] = look.split('/')
  return { theme, brand, mode }
}
const fontFor = look => (lookParts(look).theme === 'terminal' ? 'Geist Mono' : 'Geist')

/** The value a table's `tokens` holds for a token in a look. */
function tokenIn(table, name, look) {
  const value = table.tokens?.[name]
  if (value === undefined) return undefined
  return Array.isArray(value) ? value[table.looks.indexOf(look)] : value
}

const focused = id => /(^|\+|\/)focus-visible(\+|$)/.test(id.split('/').at(-1))

/** A focus ring as an outline at offset 0 (Button's `outline: width solid ring`). */
function ring(table, cell, id, look) {
  if (!focused(id)) return undefined
  const color = cell.root?.['slot:focus-ring']
  if (!color) return undefined
  const width = px(tokenIn(table, '--a63-control-focus-ring-width', look)) ?? 2
  return { c: rgba(color), w: width }
}

// ---------------------------------------------------------------- drawers

/** Button: one row, the label (or an icon for the icon sizes), every value from the cell. */
function button(table, cell, id, look) {
  const r = cell.root ?? {}
  const label = cell.label ?? {}
  const [, size] = id.split('/')
  const height = px(r['property:height']) ?? px(r['property:min-height']) ?? px(r['slot:height'])
  const iconOnly = size.startsWith('icon')
  const tile = size === 'tile'
  const radius = px(r['slot:radius'])
  const fontSize =
    px(r['property:font-size']) ?? px(tokenIn(table, `--a63-control-font-size-${size}`, look)) ?? 13
  const fg = rgba(label['property:color'] ?? r['slot:foreground'])
  const iconSize = px(r['slot:icon-size']) ?? 16
  const icon = {
    shape: 'icon',
    w: iconSize,
    h: iconSize,
    s: rgba(r['slot:foreground']),
    o: num(r['slot:icon-opacity']),
  }
  const text = {
    shape: 'text',
    c: 'Button',
    f: fg,
    z: fontSize,
    lh: px(r['property:line-height']) ?? px(r['slot:content-lh']),
    font: fontFor(look),
    wt: 'Medium',
    u: r['property:text-decoration'] === 'underline',
    o: num(label['property:opacity']),
  }
  const loading = /loading/.test(id.split('/').at(-1))
  const children = iconOnly ? [icon] : tile ? [icon, text] : [text]
  if (loading)
    children.push({
      shape: 'spinner',
      w: iconSize,
      h: iconSize,
      f: rgba(r['slot:loading-foreground']),
      abs: true,
    })
  // The highlight panel (button.css ::after): under the label, inset from the sides, top 42%.
  const highlight = gradients(r['slot:highlight'])
  if (highlight?.length)
    children.unshift({
      shape: 'box',
      lay: 'abs',
      abs: true,
      under: true,
      pin: iconOnly
        ? { top: 1, inset: [0, 0], hp: 0.52 }
        : { top: 2, inset: [0.09, (radius ?? 0) * 0.75], hp: 0.42 },
      r: iconOnly ? undefined : Math.max((radius ?? 0) - 2, 2),
      rr: iconOnly ? [radius ?? 0, radius ?? 0, (height ?? 0) / 2, (height ?? 0) / 2] : undefined,
      g: highlight,
      o: num(r['slot:highlight-opacity']),
    })
  return {
    shape: 'box',
    lay: tile ? 'col' : 'row',
    g: gradients(r['property:background-image'] ?? r['slot:gloss']),
    ...press(r['property:transform']),
    h: tile ? undefined : height,
    minH: tile ? px(r['property:min-height']) : undefined,
    w: iconOnly ? (px(r['property:width']) ?? height) : tile ? 96 : undefined,
    px: iconOnly
      ? 0
      : tile
        ? 12
        : (px(r['property:padding-inline']) ?? px(r['slot:padding-inline'])),
    py: tile ? 12 : 0,
    gap: px(label['property:gap']) ?? px(r['slot:gap']),
    r: radius !== undefined && height !== undefined ? Math.min(radius, height / 2) : radius,
    f: rgba(r['property:background-color'] ?? r['slot:background']),
    s: rgba(r['property:border-color'] ?? r['slot:border-color']),
    sw: px(r['slot:border-width']) ?? 1,
    dash: r['property:border-style'] === 'dashed',
    o: num(r['property:opacity']),
    ring: ring(table, cell, id, look),
    k: children,
  }
}

function badge(table, cell, id, look) {
  const r = cell.root ?? {}
  const height = px(r['property:height'])
  return {
    shape: 'box',
    lay: 'row',
    h: height,
    minW: px(r['property:min-width']),
    px: px(r['property:padding-inline']),
    r: Math.min(px(r['property:border-radius']) ?? 0, (height ?? 0) / 2),
    f: rgba(r['property:background-color']),
    s: rgba(r['property:border-color']),
    sw: 1,
    o: num(r['property:opacity']),
    ring: ring(table, cell, id, look),
    k: [
      {
        shape: 'text',
        c: 'Badge',
        f: rgba(r['property:color']),
        z: px(r['property:font-size']) ?? 12,
        font: fontFor(look),
        wt: Number(r['property:font-weight']) >= 600 ? 'SemiBold' : 'Medium',
      },
    ],
  }
}

function switchDrawer(table, cell, id, look) {
  const r = cell.root ?? {}
  const t = cell.thumb ?? {}
  const thumb = px(r['slot:thumb']) ?? 16
  const aspect = num(r['slot:thumb-aspect']) ?? 1
  const w = thumb * (1 + aspect) + 6
  const h = thumb + 6
  const sx = num(t['slot:thumb-sx']) ?? 1
  const tw = thumb * aspect * sx
  return {
    shape: 'box',
    lay: 'abs',
    w,
    h,
    r: h / 2,
    f: rgba(r['property:background-color'] ?? r['slot:track']),
    s: rgba(r['property:border-color'] ?? r['slot:border']),
    sw: 1,
    o: num(r['property:opacity']),
    ring: ring(table, cell, id, look),
    k: [
      {
        shape: 'box',
        x: 3 + (px(t['slot:thumb-x']) ?? 0),
        y: 3,
        w: tw,
        h: thumb,
        r: thumb / 2,
        f: rgba(r['slot:thumb-bg']),
      },
    ],
  }
}

function radio(table, cell, id, look) {
  const r = cell.root ?? {}
  const size = px(r['slot:size']) ?? 16
  const dot = px(r['slot:dot-size']) ?? 8
  const indicator = cell.indicator?.['property:background-color']
  return {
    shape: 'box',
    lay: 'abs',
    w: size,
    h: size,
    r: size / 2,
    f: rgba(r['property:background-color']),
    s: rgba(r['property:border-color'] ?? r['slot:border']),
    sw: 1,
    o: num(r['property:opacity']),
    ring: ring(table, cell, id, look),
    k: indicator
      ? [
          {
            shape: 'box',
            x: (size - dot) / 2,
            y: (size - dot) / 2,
            w: dot,
            h: dot,
            r: dot / 2,
            f: rgba(indicator),
          },
        ]
      : [],
  }
}

// ------------------------------------------------- shared parts for the other drawers

const WEIGHTS = { 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold' }
const weight = (value, fallback = 'Regular') => WEIGHTS[Number(value)] ?? fallback

/** A text colour for parts the cells leave uncoloured (they inherit it from the page). */
const ink = look =>
  lookParts(look).mode === 'dark' ? [0.95, 0.95, 0.95, 1] : [0.14, 0.14, 0.14, 1]

/** Line height in px: `20px`, or a ratio of the font size. */
function lineHeight(value, size) {
  const abs = px(value)
  if (abs !== undefined) return abs
  const ratio = num(value)
  return ratio !== undefined && !Number.isNaN(ratio) && ratio > 0
    ? Math.round(ratio * size * 10) / 10
    : undefined
}

/** A text box from a part's type properties, falling back to `inherit` (another part). */
function text(look, c, part = {}, inherit = {}, { size = 13, wt = 'Regular' } = {}) {
  const z = px(part['property:font-size']) ?? px(inherit['property:font-size']) ?? size
  return {
    shape: 'text',
    c,
    f: rgba(part['property:color'] ?? inherit['property:color']) ?? ink(look),
    z,
    lh: lineHeight(part['property:line-height'] ?? inherit['property:line-height'], z),
    font: fontFor(look),
    wt: weight(part['property:font-weight'] ?? inherit['property:font-weight'], wt),
    u: (part['property:text-decoration-line'] ?? part['property:text-decoration']) === 'underline',
    st:
      (part['property:text-decoration-line'] ?? inherit['property:text-decoration-line']) ===
      'line-through',
    o: num(part['property:opacity']),
  }
}

/** The radius of a part: one value, or four when the corners differ (logical, LTR). */
function radius(part) {
  const corners = [
    part['property:border-start-start-radius'],
    part['property:border-start-end-radius'],
    part['property:border-end-end-radius'],
    part['property:border-end-start-radius'],
  ].map(px)
  if (corners.some(v => v !== undefined)) {
    const all = corners.map(v => v ?? px(part['property:border-radius']) ?? 0)
    return all.every(v => v === all[0]) ? { r: all[0] } : { rr: all }
  }
  return { r: px(part['property:border-radius']) }
}

/** A focus ring from any part's outline, or the root's focus-ring slot. */
function ringOf(table, cell, id, look, part) {
  if (!focused(id)) return undefined
  const p = cell[part] ?? {}
  const color =
    p['property:outline-color'] ?? p['slot:focus-ring'] ?? cell.root?.['slot:focus-ring']
  if (!color) return undefined
  const width =
    px(p['property:outline-width']) ??
    px(tokenIn(table, '--a63-control-focus-ring-width', look)) ??
    2
  const offset = px(p['property:outline-offset'])
  return { c: rgba(color), w: width, ...(offset ? { o: offset } : {}) }
}

/** Per-side border colours (logical, LTR) as one stroke with the hidden sides at width 0. */
function borders(part = {}) {
  const sides = ['block-start', 'inline-end', 'block-end', 'inline-start'].map(side =>
    rgba(part[`property:border-${side}-color`])
  )
  if (sides.every(c => !c)) return {}
  const w = px(part['property:border-width']) ?? 1
  const shown = sides.map(c => Boolean(c && c[3] > 0))
  const color = sides.find((c, i) => shown[i]) ?? sides.find(Boolean)
  return shown.every(Boolean)
    ? { s: color, sw: w, sb: undefined }
    : { s: color, sb: shown.map(on => (on ? w : 0)) }
}

/** A box from a part's fill, border, radius, padding and opacity. */
function surface(part = {}, extra = {}) {
  const bottom = px(part['property:border-bottom-width'] ?? part['property:border-block-end-width'])
  const all = px(part['property:border-width'])
  const stroke = rgba(
    part['property:border-color'] ??
      part['property:border-bottom-color'] ??
      part['property:border-block-end-color'] ??
      part['slot:border']
  )
  const pad = px(part['property:padding'])
  return {
    shape: 'box',
    lay: 'row',
    f: rgba(part['property:background-color']),
    s: stroke,
    ...(bottom !== undefined && all === undefined
      ? { sb: [0, 0, bottom, 0] }
      : { sw: all === 0 ? undefined : (all ?? 1) }),
    ...(all === 0 && bottom === undefined ? { s: undefined } : {}),
    px: px(part['property:padding-inline']) ?? pad,
    py: px(part['property:padding-block']) ?? pad,
    gap: px(part['property:gap']),
    h: px(part['property:height']) ?? px(part['property:block-size']),
    minW: px(part['property:min-width']),
    o: num(part['property:opacity']),
    ...radius(part),
    ...extra,
  }
}

const stateOf = id => id.split('/').at(-1)
const has = (id, state) => stateOf(id).split('+').includes(state)

// ---------------------------------------------------------------- more drawers

function accordion(table, cell, id, look) {
  const t = cell.trigger ?? {}
  const inner = cell['content-inner'] ?? {}
  const kids = [
    surface(t, {
      w: 280,
      al: 'SPACE_BETWEEN',
      ring: ringOf(table, cell, id, look, 'trigger'),
      k: [
        text(look, 'Section title', t, cell.root),
        {
          shape: 'icon',
          w: px(cell.indicator?.['property:width']) ?? 16,
          h: 16,
          s: rgba(cell.indicator?.['property:color']),
        },
      ],
    }),
  ]
  if (has(id, 'open'))
    kids.push({
      shape: 'box',
      lay: 'row',
      al: 'MIN',
      w: 280,
      px: px(inner['property:padding-inline']),
      pt: px(inner['property:padding-top']),
      pb: px(inner['property:padding-bottom']),
      k: [text(look, 'The answer, shown when open.', cell.content, cell.root)],
    })
  return { ...surface(cell.item), lay: 'col', ca: 'MIN', k: kids }
}

function alert(table, cell, id, look) {
  const r = cell.root ?? {}
  const icon = px(r['slot:icon-size']) ?? 16
  return surface(r, {
    lay: 'row',
    ca: 'MIN',
    px: px(r['slot:padding-inline']),
    py: px(r['slot:padding-block']),
    gap: px(r['slot:gap-x']),
    k: [
      {
        shape: 'icon',
        w: icon,
        h: icon,
        s: rgba(cell.icon?.['property:color'] ?? r['slot:accent']),
      },
      {
        shape: 'box',
        lay: 'col',
        ca: 'MIN',
        gap: px(r['slot:gap-y']),
        k: [
          text(look, 'Alert title', cell.title, r, { wt: 'Medium' }),
          text(look, 'A line that explains what happened.', cell.description, r),
        ],
      },
    ],
  })
}

function amount(table, cell, id, look) {
  const r = cell.root ?? {}
  return { shape: 'box', lay: 'row', k: [text(look, '1,234.56', r, {}, { wt: 'SemiBold' })] }
}

function chatMessage(table, cell, id, look) {
  const r = cell.root ?? {}
  const c = cell.content ?? {}
  const bubble = c['property:background-color'] !== undefined
  const kids = [
    {
      ...surface(c),
      px: px(c['property:padding-inline']) ?? (bubble ? px(r['slot:bubble-padding-inline']) : 0),
      py: px(c['property:padding-block']) ?? (bubble ? px(r['slot:bubble-padding-block']) : 0),
      r: px(c['property:border-radius']) ?? (bubble ? px(r['slot:bubble-radius']) : 0),
      k: [text(look, has(id, 'streaming') ? 'Writing a reply…' : 'A message in the chat.', c, r)],
    },
  ]
  if (has(id, 'error')) kids.push(text(look, 'Couldn’t send. Retry', cell.error, r))
  return {
    shape: 'box',
    lay: 'col',
    ca: id.startsWith('user/') ? 'MAX' : 'MIN',
    w: 280,
    gap: px(cell.body?.['property:gap']),
    k: kids,
  }
}

function destinationLink(table, cell, id, look) {
  const r = cell.root ?? {}
  return {
    ...surface(r),
    px: 2,
    ring: ringOf(table, cell, id, look, 'root'),
    k: [text(look, 'Destination', r)],
  }
}

function empty(table, cell, id, look) {
  const r = cell.root ?? {}
  const kids = []
  if (cell.icon?.['property:width'])
    kids.push(
      surface(cell.icon, {
        w: px(cell.icon['property:width']),
        h: px(cell.icon['property:height']),
        k: [{ shape: 'icon', w: 20, h: 20, s: rgba(cell.icon['property:color']) }],
      })
    )
  kids.push({
    shape: 'box',
    lay: 'col',
    gap: 4,
    k: [
      text(look, 'Nothing here yet', cell.title, r),
      text(look, 'Items you add show up here.', cell.description, r),
    ],
  })
  if (has(id, 'error') && !has(id, 'collapsed'))
    kids.push(
      surface(cell['error-box'], {
        px: 12,
        k: [text(look, 'Error: request timed out', cell['error-text'], r)],
      })
    )
  return surface(r, { lay: 'col', w: 280, k: kids })
}

function field(table, cell, id, look) {
  const r = cell.root ?? {}
  const legend = id.startsWith('legend/')
  const kids = [
    legend
      ? text(look, 'Legend', cell.legend, r)
      : text(look, 'Label', cell.title, { ...r, ...cell.label }, { wt: 'Medium' }),
    text(look, 'Helper text under the control.', cell.description, r),
  ]
  if (has(id, 'invalid')) kids.push(text(look, 'This field is required.', cell.error, r))
  return {
    shape: 'box',
    lay: 'col',
    ca: 'MIN',
    gap: px((cell.content ?? {})['property:gap']) ?? 2,
    o: num(cell.label?.['property:opacity']),
    k: kids,
  }
}

function loadMore(table, cell, id, look) {
  const r = cell.root ?? {}
  const state = stateOf(id)
  const msg = cell.message ?? {}
  const box = {
    shape: 'box',
    lay: 'row',
    py: px(r['property:padding-block']),
    gap: 8,
    w: 240,
    k: [],
  }
  if (state === 'hidden') return { ...box, s: ink(look), dash: true, o: 0.3 }
  if (state === 'loading')
    box.k.push({ shape: 'spinner', w: 16, h: 16, f: rgba(cell.spinner?.['property:color']) })
  if (state === 'exhausted' || state === 'failed')
    box.k.push({ shape: 'icon', w: 16, h: 16, s: rgba(cell.icon?.['property:color']) })
  const words = {
    loading: 'Loading more',
    exhausted: 'You’re all caught up',
    failed: 'Couldn’t load',
    custom: 'Custom message',
  }
  box.k.push({ ...surface(msg), k: [text(look, words[state] ?? 'Load more', msg)] })
  if (state === 'failed') box.k.push(text(look, 'Retry', cell.action, msg))
  return box
}

function message(table, cell, id, look) {
  const b = cell.bubble ?? {}
  const c = cell.content ?? {}
  const out = id.startsWith('outgoing/')
  return {
    shape: 'box',
    lay: 'col',
    ca: out ? 'MAX' : 'MIN',
    w: 240,
    gap: 4,
    k: [
      surface(b, {
        px: px(c['property:padding-inline']),
        py: px(c['property:padding-block']),
        k: [text(look, 'A message', b, cell.root)],
      }),
      text(look, '9:41', cell.meta, cell.root),
    ],
  }
}

function pageTitle(table, cell, id, look) {
  const bar = cell.bar ?? {}
  const kids = [surface(bar, { w: 320, h: 44, k: [text(look, 'Title', cell['bar-title'], bar)] })]
  if (id.startsWith('large/'))
    kids.push({
      shape: 'box',
      lay: 'col',
      ca: 'MIN',
      w: 320,
      px: px(cell.large?.['property:padding-inline']),
      py: 8,
      k: [text(look, 'Title', cell.heading), text(look, 'A line under the title', cell.meta)],
    })
  return { shape: 'box', lay: 'col', ca: 'MIN', k: kids }
}

function progress(table, cell, id, look) {
  const t = cell.track ?? {}
  const state = stateOf(id)
  const h = px(t['property:height']) ?? 6
  const w = 200
  const [from, to] =
    state === 'indeterminate' ? [0.35, 0.65] : state === 'complete' ? [0, 1] : [0, 0.6]
  return {
    shape: 'box',
    lay: 'col',
    gap: 6,
    k: [
      {
        shape: 'box',
        lay: 'row',
        al: 'SPACE_BETWEEN',
        w,
        k: [
          text(look, 'Uploading', cell.label),
          text(look, state === 'complete' ? '100%' : '60%', cell.value),
        ],
      },
      {
        ...surface(t),
        lay: 'abs',
        w,
        h,
        k: [
          {
            shape: 'box',
            lay: 'abs',
            x: w * from,
            y: 0,
            w: w * (to - from),
            h,
            r: px(t['property:border-radius']),
            f: rgba(cell.indicator?.['property:background-color']),
            g: gradients(cell.indicator?.['property:background-image']),
          },
        ],
      },
    ],
  }
}

function segmented(table, cell, id, look) {
  const t = cell.track ?? {}
  const it = cell.item ?? {}
  const selected = has(id, 'selected')
  const icon = id.split('/')[1] === 'icon'
  const item = surface(it, {
    f: selected
      ? rgba(cell.indicator?.['property:background-color'])
      : rgba(it['property:background-color']),
    s: undefined,
    h:
      (px(t['property:height']) ?? 32) -
      2 * ((px(t['property:padding']) ?? 3) + (px(t['property:border-width']) ?? 1)),
    ring: ringOf(table, cell, id, look, 'item'),
    k: [
      icon
        ? { shape: 'icon', w: 16, h: 16, s: rgba(it['property:color']) }
        : text(look, 'Week', it, {}, { wt: 'Medium' }),
    ],
  })
  const other = surface(
    { ...it, 'property:opacity': undefined },
    {
      s: undefined,
      f: undefined,
      h: item.h,
      k: [text(look, icon ? '·' : 'Day', it, {}, { wt: 'Medium' })],
    }
  )
  return surface(t, { k: [other, item] })
}

function select(table, cell, id, look) {
  const r = cell.root ?? {}
  const state = stateOf(id)
  if (state.endsWith('-item')) {
    const ind = cell['item-indicator'] ?? {}
    return {
      shape: 'box',
      lay: 'row',
      al: 'SPACE_BETWEEN',
      w: 160,
      h: px(r['property:height']),
      px: 8,
      o: num(cell.item?.['property:opacity']),
      k: [
        text(look, 'Option', cell.item, r),
        {
          shape: 'icon',
          w: px(ind['property:width']) ?? 14,
          h: 14,
          s: rgba(ind['property:color']),
        },
      ],
    }
  }
  const glyph = px(cell['icon-glyph']?.['property:width']) ?? 16
  return surface(r, {
    w: 160,
    al: 'SPACE_BETWEEN',
    ring: ringOf(table, cell, id, look, 'root'),
    k: [
      text(look, state === 'placeholder' ? 'Choose one' : 'Option', cell.value, r),
      { shape: 'icon', w: glyph, h: glyph, s: rgba(cell.icon?.['property:color']) },
    ],
  })
}

function skeleton(table, cell, id, look) {
  const kind = id.split('/')[0]
  const [w, h] = kind === 'circle' ? [40, 40] : kind === 'text' ? [160, 12] : [120, 48]
  const r = px(cell.root?.['property:border-radius'])
  return surface(cell.root, {
    lay: 'abs',
    w,
    h,
    r: r !== undefined ? Math.min(r, h / 2) : undefined,
    s: undefined,
  })
}

function slider(table, cell, id, look) {
  const r = cell.root ?? {}
  const rail = px(r['slot:rail']) ?? 4
  const thumb = (px(r['slot:thumb']) ?? 16) * (num(cell.thumb?.['property:scale']) ?? 1)
  const vertical = id.split('/')[1] === 'vertical'
  const len = 160
  const at = len * 0.6
  const fill = rgba(cell.indicator?.['property:background-color'])
  const [W, H] = vertical ? [thumb, len] : [len, thumb]
  const railBox = vertical
    ? { x: (thumb - rail) / 2, y: 0, w: rail, h: len }
    : { x: 0, y: (thumb - rail) / 2, w: len, h: rail }
  const fillBox = vertical
    ? { x: railBox.x, y: len - at, w: rail, h: at }
    : { x: 0, y: railBox.y, w: at, h: rail }
  const t = vertical ? { x: 0, y: len - at - thumb / 2 } : { x: at - thumb / 2, y: (H - thumb) / 2 }
  return {
    shape: 'box',
    lay: 'abs',
    w: W,
    h: H,
    o: num(r['property:opacity']),
    k: [
      {
        shape: 'box',
        lay: 'abs',
        ...railBox,
        r: rail / 2,
        f: rgba(cell.track?.['property:background-color']),
      },
      { shape: 'box', lay: 'abs', ...fillBox, r: rail / 2, f: fill },
      {
        shape: 'box',
        lay: 'abs',
        ...t,
        w: thumb,
        h: thumb,
        r: thumb / 2,
        f: [1, 1, 1, 1],
        s: fill,
        sw: has(id, 'focus-visible') ? 3 : 1,
      },
    ],
  }
}

function steps(table, cell, id, look) {
  const r = cell.root ?? {}
  if (id.startsWith('segments/')) return surface(cell.segment, { lay: 'abs', w: 64, s: undefined })
  const m = cell.marker ?? {}
  return {
    shape: 'box',
    lay: 'row',
    gap: px(r['property:gap']) ?? 8,
    k: [
      surface(m, {
        w: 24,
        h: 24,
        px: 0,
        k: [text(look, '2', m, {}, { size: 12, wt: 'SemiBold' })],
      }),
      text(look, 'Step', cell.label),
      surface(cell.connector, { lay: 'abs', w: 32, h: 2, s: undefined }),
    ],
  }
}

function tabBar(table, cell, id, look) {
  const it = cell.item ?? {}
  const badge = cell.badge ?? {}
  return surface(cell.root, {
    w: 96,
    py: 8,
    k: [
      {
        ...surface(it),
        lay: 'col',
        gap: 2,
        px: 8,
        ring: ringOf(table, cell, id, look, 'item'),
        k: [
          { shape: 'icon', w: 24, h: 24, s: rgba(it['property:color']) },
          text(look, 'Home', it),
          surface(badge, {
            abs: true,
            x: 40,
            y: 0,
            h: 16,
            minW: 16,
            px: 4,
            k: [text(look, '3', badge, {}, { size: 11 })],
          }),
        ],
      },
    ],
  })
}

function tabs(table, cell, id, look) {
  const root = cell.root ?? {}
  const t = cell.tab ?? {}
  const ind = cell.indicator ?? {}
  const selected = has(id, 'selected')
  const underline = id.startsWith('underline/')
  const tab = surface(t, {
    s: undefined,
    sb: undefined,
    h: px(t['property:height']) ?? px(t['property:min-height']),
    py: px(t['property:padding-block']) ?? 0,
    f:
      selected && !underline
        ? (rgba(ind['property:background-color']) ?? rgba(t['property:background-color']))
        : rgba(t['property:background-color']),
    g: gradients(t['property:background-image']),
    ring: ringOf(table, cell, id, look, 'tab'),
    k: [text(look, 'Overview', t, {}, { wt: 'Medium' })],
  })
  if (selected && underline)
    tab.k.push({
      shape: 'box',
      lay: 'abs',
      abs: true,
      x: 0,
      y: (tab.h ?? 32) - 2,
      w: 72,
      h: 2,
      r: 1,
      f: rgba(ind['property:background-color']),
    })
  // The second tab sits beside the one in the state, so it shows the instance's rest cell.
  const restId = id.replace(/[^/]+$/, 'rest')
  const rest = (table.cells[restId] ? cellIn(table, restId, look).tab : undefined) ?? t
  const other = {
    ...tab,
    f: rgba(rest['property:background-color']),
    g: gradients(rest['property:background-image']),
    ring: undefined,
    o: undefined,
    k: [text(look, 'Activity', rest, {}, { wt: 'Medium' })],
  }
  return surface(root, { k: [tab, other] })
}

function toggle(table, cell, id, look) {
  const r = cell.root ?? {}
  const h = px(r['property:height']) ?? px(r['slot:height'])
  return surface(r, {
    h,
    f: rgba(r['property:background-color'] ?? r['slot:background']),
    s: rgba(r['property:border-color']),
    sw: px(r['slot:border-width']) ?? 1,
    px: px(r['property:padding-inline']) ?? px(r['slot:padding-inline']),
    r: Math.min(px(r['property:border-radius']) ?? px(r['slot:radius']) ?? 0, (h ?? 0) / 2),
    ring: ringOf(table, cell, id, look, 'root'),
    k: [text(look, 'Bold', r, {}, { wt: 'Medium' })],
  })
}

// ------------------------------------------------- drawers for the #733 and #736 recipes

/** A colour for a photo where a drawer shows an image (the cells have no picture). */
const PHOTO = [0.62, 0.68, 0.76, 1]
/** A dark picture behind controls that sit over media. */
const MEDIA = [0.16, 0.19, 0.24, 1]

/** A state that renders nothing (closed): a dashed outline the size of the component. */
const absent = (look, w, h) => ({
  shape: 'box',
  lay: 'abs',
  w,
  h,
  r: 8,
  s: ink(look),
  dash: true,
  o: 0.35,
})

/** A box at opacity 0 (entering or leaving): kept, inside a dashed outline that shows where. */
const veiled = (look, box) =>
  box.o === 0 ? { shape: 'box', lay: 'row', s: ink(look), dash: true, sw: 1, k: [box] } : box

/** A placeholder for a button another component composes (Button has its own sheet). */
const slotButton = (look, label) => ({
  shape: 'box',
  lay: 'row',
  h: 32,
  px: 12,
  r: 8,
  s: ink(look),
  dash: true,
  o: 0.5,
  k: [text(look, label, {}, {}, { wt: 'Medium' })],
})

const icon = (size, color, extra = {}) => ({
  shape: 'icon',
  w: size,
  h: size,
  s: rgba(color),
  ...extra,
})

/** Dialog and AlertDialog: the panel over its backdrop. */
function overlay(table, cell, id, look, { alert = false } = {}) {
  const r = cell.root ?? {}
  const h = cell.header ?? {}
  const f = cell.footer ?? {}
  const W = px(r['property:max-width']) ?? 512
  if (stateOf(id) === 'closed') return absent(look, W + 48, 160)
  const pad = px(h['property:padding-inline-start']) ?? px(h['property:padding-inline']) ?? 20
  const head = []
  if (alert) {
    const m = cell.media ?? {}
    head.push(
      surface(m, {
        w: px(m['property:width']),
        h: px(m['property:height']),
        px: 0,
        py: 0,
        k: [icon(px(cell['media-glyph']?.['property:width']) ?? 24, m['property:color'])],
      })
    )
  }
  head.push(
    text(look, alert ? 'Delete this project?' : 'Edit profile', cell.title, r, { wt: 'SemiBold' }),
    text(
      look,
      alert ? 'The project and its files are removed.' : 'Changes save when you press Save.',
      cell.description,
      r
    )
  )
  const kids = [
    {
      shape: 'box',
      lay: 'col',
      ca: 'MIN',
      w: W,
      px: pad,
      pt: px(h['property:padding-top']),
      pb: px(h['property:padding-bottom']),
      gap: px(h['property:gap']),
      k: head,
    },
  ]
  if (cell.panel)
    kids.push({
      shape: 'box',
      lay: 'col',
      ca: 'MIN',
      w: W,
      px: px(cell.panel['property:padding']),
      py: px(cell.panel['property:padding']),
      k: [text(look, 'The dialog’s content.', {}, r)],
    })
  const top = px(f['property:border-top-width'])
  kids.push({
    shape: 'box',
    lay: 'row',
    al: 'MAX',
    w: W,
    gap: px(f['property:gap']),
    px: px(f['property:padding-inline']),
    pt: px(f['property:padding-top']),
    pb: px(f['property:padding-bottom']),
    f: rgba(f['property:background-color']),
    s: top ? rgba(f['property:border-top-color']) : undefined,
    sb: top ? [top, 0, 0, 0] : undefined,
    k: [slotButton(look, 'Cancel'), slotButton(look, alert ? 'Delete' : 'Save')],
  })
  if (cell['close-button']) {
    const c = cell['close-button']
    const size = px(r['slot:close-size']) ?? 28
    kids.push(
      surface(c, {
        abs: true,
        x: W - 12 - size,
        y: 12,
        w: size,
        h: size,
        px: 0,
        py: 0,
        s: undefined,
        ring: ringOf(table, cell, id, look, 'close-button'),
        k: [icon(px(cell['close-button-glyph']?.['property:width']) ?? 16, c['property:color'])],
      })
    )
  }
  const panel = {
    ...surface(r),
    lay: 'col',
    ca: 'MIN',
    w: W,
    px: 0,
    py: 0,
    gap: 0,
    clip: true,
    k: kids,
  }
  const b = cell.backdrop ?? {}
  return veiled(look, {
    shape: 'box',
    lay: 'row',
    px: 24,
    py: 24,
    r: 8,
    f: rgba(b['property:background-color']),
    o: num(b['property:opacity']) ?? panel.o,
    k: [panel],
  })
}

/** Input, Textarea and SearchField (Input's cells with a search icon and a clear button). */
function textField(table, cell, id, look, { multi = false, search = false } = {}) {
  const c = cell.control ?? {}
  const value = text(
    look,
    multi ? 'A note that runs\nover two lines' : search ? 'design tokens' : 'Value',
    c
  )
  const muted =
    cell.addon?.['property:color'] ?? cell.text?.['property:color'] ?? c['property:color']
  const k = search
    ? [{ shape: 'box', lay: 'row', gap: 8, k: [icon(16, muted), value] }, icon(16, muted)]
    : [value]
  return {
    ...surface(c),
    ...borders(c),
    lay: multi ? 'col' : 'row',
    al: search ? 'SPACE_BETWEEN' : 'MIN',
    ca: multi ? 'MIN' : 'CENTER',
    w: 240,
    h: px(c['property:height']),
    minH: px(c['slot:min-height']),
    px: px(c['property:padding-inline']),
    py: px(c['property:padding-block']),
    gap: undefined,
    ring: ringOf(table, cell, id, look, 'control'),
    k,
  }
}

function toggleGroup(table, cell, id, look) {
  const r = cell.root ?? {}
  const rest = cellIn(table, id.replace(/[^/]+$/, 'rest'), look)
  const item = (part = {}, label, extra = {}) => ({
    ...surface(part),
    h: 32,
    px: 12,
    py: 0,
    s: rgba(part['property:border-color']),
    sw: px(part['property:border-width']) ?? 1,
    r: Math.min(px(part['property:border-radius']) ?? 0, 16),
    g: gradients(part['property:background-image']),
    k: [text(look, label, part, {}, { wt: 'Medium' })],
    ...extra,
  })
  return {
    ...surface(r),
    s: undefined,
    gap: px(r['property:gap']) ?? 0,
    clip: id.startsWith('segmented/'),
    k: [
      item(cell.item, 'Bold', { ring: ringOf(table, cell, id, look, 'item') }),
      item(rest.item, 'Italic'),
      item(rest.item, 'Underline'),
    ],
  }
}

function carousel(table, cell, id, look) {
  const state = stateOf(id)
  const [, tone, orientation] = id.split('/')
  const vertical = orientation === 'vertical'
  const other = cellIn(table, id.replace(/[^/]+$/, state === 'current' ? 'rest' : 'current'), look)
  const nav = which => {
    const p = cell[which] ?? {}
    return surface(p, {
      w: px(p['property:width']),
      h: px(p['property:height']),
      px: 0,
      py: 0,
      g: gradients(p['property:background-image']),
      ring: ringOf(table, cell, id, look, which),
      k: [icon(16, p['property:color'])],
    })
  }
  const dot = cell.dot ?? {}
  const mark = (m = {}) => {
    const w = px(m['property:width']) ?? 8
    const h = px(m['property:height']) ?? 8
    return {
      shape: 'box',
      lay: 'row',
      w: px(dot['property:width']) ?? 24,
      h: px(dot['property:height']) ?? 24,
      k: [
        {
          shape: 'box',
          lay: 'abs',
          w,
          h,
          r: Math.min(px(m['property:border-radius']) ?? 0, Math.min(w, h) / 2),
          f: rgba(m['property:background-color']),
        },
      ],
    }
  }
  const [current, rest] = state === 'current' ? [cell.mark, other.mark] : [other.mark, cell.mark]
  const kids = [
    nav('previous'),
    {
      shape: 'box',
      lay: vertical ? 'col' : 'row',
      px: px(cell.dots?.['property:padding-inline']),
      py: px(cell.dots?.['property:padding-block']),
      k: [mark(current), mark(rest), mark(rest), mark(rest)],
    },
    nav('next'),
  ]
  if (state === 'cursor-active' && cell.cursor) {
    const c = cell.cursor
    kids.push(
      surface(c, {
        w: px(c['property:width']),
        h: px(c['property:height']),
        px: 0,
        py: 0,
        k: [icon(16, c['property:color'])],
      })
    )
  }
  const onMedia = tone === 'on-media'
  return {
    shape: 'box',
    lay: vertical ? 'col' : 'row',
    gap: 8,
    px: onMedia ? 12 : 0,
    py: onMedia ? 12 : 0,
    r: onMedia ? 12 : undefined,
    f: onMedia ? MEDIA : undefined,
    k: kids,
  }
}

function avatar(table, cell, id, look) {
  const r = cell.root ?? {}
  const S = px(r['property:width']) ?? 32
  const size = v => (/%$/.test(String(v)) ? (S * parseFloat(v)) / 100 : (px(v) ?? 0))
  const R = Math.min(size(r['property:border-radius']), S / 2)
  const state = stateOf(id)
  const f = cell.fallback ?? {}
  const e = cell.edge ?? {}
  const kids =
    state === 'loading' || state === 'loaded' ? [] : [text(look, 'AZ', f, {}, { wt: 'Medium' })]
  if (state === 'rest' && cell.badge) {
    const b = cell.badge
    const bw = px(b['property:width']) ?? 10
    kids.push({
      shape: 'box',
      lay: 'abs',
      abs: true,
      x: S - bw,
      y: S - bw,
      w: bw,
      h: px(b['property:height']) ?? bw,
      r: /%$/.test(String(b['property:border-radius'])) ? bw / 2 : px(b['property:border-radius']),
      f: rgba(b['property:background-color']),
    })
  }
  const face = {
    shape: 'box',
    lay: 'row',
    w: S,
    h: S,
    r: R,
    f: state === 'loaded' ? PHOTO : rgba(f['property:background-color']),
    g: state === 'loaded' ? undefined : gradients(f['property:background-image']),
    s: rgba(e['property:border-color']),
    sw: px(e['property:border-width']) ?? 1,
    k: kids,
  }
  const gap = px(r['property:outline-width'])
  if (gap) face.ring = { c: rgba(r['property:outline-color']), w: gap }
  const ring = cell.ring
  if (!ring?.['property:inset']) return face
  const out = S - 2 * (px(ring['property:inset']) ?? 0)
  const fill = rgba(ring['property:background-color'])
  return {
    shape: 'box',
    lay: 'row',
    w: out,
    h: out,
    r: R === S / 2 ? out / 2 : R + (out - S) / 2,
    f: fill,
    s: fill ? undefined : ink(look),
    dash: !fill,
    k: [face],
  }
}

function item(table, cell, id, look) {
  const r = cell.root ?? {}
  const [, , , mediaVariant, , hue, groupVariant] = id.split('/')
  const m = cell.media ?? {}
  const glyph = cell.glyph?.['property:color'] ?? cell.meta?.['property:color']
  let media
  if (hue && hue !== '-')
    media = surface(
      {},
      { w: 40, h: 40, r: 8, f: rgba(m['slot:media-fill']), k: [icon(20, m['slot:media-ink'])] }
    )
  else if (mediaVariant === 'image') {
    const h = px(m['property:height']) ?? 40
    media = {
      shape: 'box',
      lay: 'abs',
      w: h * (num(m['property:aspect-ratio']) ?? 1),
      h,
      r: px(m['property:border-radius']),
      f: PHOTO,
    }
  } else if (mediaVariant === 'icon')
    media = surface(m, {
      w: 32,
      h: 32,
      r: 8,
      k: [icon(px(cell['media-glyph']?.['property:width']) ?? 16, glyph)],
    })
  else media = icon(20, glyph)
  const box = {
    ...surface(r),
    lay: 'row',
    al: 'MIN',
    w: 320,
    ring: ringOf(table, cell, id, look, 'root'),
    k: [
      media,
      {
        shape: 'box',
        lay: 'col',
        ca: 'MIN',
        gap: px(cell.content?.['property:gap']),
        k: [
          text(look, 'Item title', cell.title, r, { wt: 'Medium' }),
          text(look, 'A line of detail', cell.description, r),
        ],
      },
    ],
  }
  return groupVariant === 'inset' ? surface(cell.group, { px: 4, py: 4, k: [box] }) : box
}

function card(table, cell, id, look) {
  const r = cell.root ?? {}
  const W = 280
  const pad = px(r['property:padding']) ?? 0
  const inner = W - 2 * pad
  const overlayCard = id.startsWith('overlay/')
  const block = (part = {}, k, extra = {}) => ({
    shape: 'box',
    lay: 'col',
    ca: 'MIN',
    w: inner,
    gap: px(part['property:gap']),
    px: px(part['property:padding']),
    py: px(part['property:padding']),
    k,
    ...extra,
  })
  const title = text(look, 'Card title', cell.title, r, { wt: 'Bold' })
  const m = cell.media ?? {}
  const media = {
    shape: 'box',
    lay: 'col',
    al: 'MAX',
    ca: 'MIN',
    w: inner,
    h: overlayCard ? 200 : 120,
    r: px(m['property:border-radius']),
    f: rgba(m['property:background-color']),
    clip: true,
    k: [],
  }
  if (overlayCard) {
    const bottom = cell['media-overlay-bottom'] ?? {}
    Object.assign(media, {
      g: gradients(cell['media-overlay-scrim']?.['property:background-image']),
      px: px(bottom['property:padding']),
      py: px(bottom['property:padding']),
      k: [title],
    })
  }
  const f = cell.footer ?? {}
  const kids = [
    block(cell.header, [text(look, 'Label', cell.label, r)]),
    media,
    block(cell.content, [
      ...(overlayCard ? [] : [title]),
      text(look, 'Two lines of supporting text.', cell.description, r),
    ]),
    block(f, [text(look, 'Read more', cell.link, r, { wt: 'Medium' })], {
      lay: 'row',
      px: px(f['property:padding-inline']),
      pt: px(f['property:padding-block-start']),
      pb: px(f['property:padding-block-end']),
      py: undefined,
    }),
  ]
  if (cell.wash?.['property:background-color'])
    kids.push({
      shape: 'box',
      lay: 'abs',
      abs: true,
      under: true,
      pin: { top: 0, inset: [0, 0], hp: 1 },
      r: px(cell.wash['property:border-radius']),
      f: rgba(cell.wash['property:background-color']),
      o: num(cell.wash['property:opacity']),
    })
  if (has(id, 'cursor-active') && cell['cursor-label']) {
    const c = cell['cursor-label']
    kids.push(
      surface(c, {
        abs: true,
        k: [
          icon(px(cell['cursor-label-glyph']?.['property:width']) ?? 12, c['property:color']),
          text(look, 'Open', c),
        ],
      })
    )
  }
  return {
    ...surface(r),
    lay: 'col',
    ca: 'MIN',
    w: W,
    px: pad,
    py: pad,
    gap: 0,
    ring: ringOf(table, cell, id, look, 'root'),
    k: kids,
  }
}

function calendar(table, cell, id, look) {
  const r = cell.root ?? {}
  const size = px(r['slot:cell-size']) ?? 36
  const rest = cellIn(table, 'rest', look)
  const day = (c, n) => {
    const b = c['day-button'] ?? {}
    const dot = c['today-dot']?.['property:background-color']
    const k = [text(look, n, { ...c.day, ...b }, r)]
    if (dot)
      k.push({
        shape: 'box',
        lay: 'abs',
        abs: true,
        x: size / 2 - 2,
        y: size - 8,
        w: 4,
        h: 4,
        r: 2,
        f: rgba(dot),
      })
    return {
      ...surface(b),
      w: size,
      h: size,
      px: 0,
      py: 0,
      s: undefined,
      ring: ringOf(table, c, id, look, 'day-button'),
      k,
    }
  }
  const nb = cell['nav-button'] ?? {}
  const nav = () =>
    surface(nb, {
      w: 28,
      h: 28,
      px: 0,
      py: 0,
      ring: ringOf(table, cell, id, look, 'nav-button'),
      k: [icon(px(cell.chevron?.['property:width']) ?? 16, nb['property:color'])],
    })
  const cellBox = k => ({ shape: 'box', lay: 'row', w: size, h: size, k: [k] })
  return {
    shape: 'box',
    lay: 'col',
    gap: 4,
    k: [
      {
        shape: 'box',
        lay: 'row',
        al: 'SPACE_BETWEEN',
        w: 3 * size,
        k: [nav(), text(look, 'Dec 2026', cell['caption-label'], r), nav()],
      },
      {
        shape: 'box',
        lay: 'row',
        k: ['Mo', 'Tu', 'We'].map(d => cellBox(text(look, d, cell.weekday, r))),
      },
      { shape: 'box', lay: 'row', k: [day(rest, '8'), day(cell, '9'), day(rest, '10')] },
    ],
  }
}

function dropdownMenu(table, cell, id, look) {
  const state = stateOf(id)
  const r = cell.root ?? {}
  const W = 200
  if (state === 'closed') return absent(look, W, 140)
  const pad = px(r['property:padding']) ?? 4
  const inner = W - 2 * pad
  const rest = cellIn(table, id.replace(/[^/]+$/, 'rest'), look)
  const row = (c, label, { check, sub, shortcut } = {}) => {
    const it = c.item ?? {}
    const lead =
      check === undefined
        ? icon(16, c.glyph?.['property:color'])
        : icon(16, c['item-indicator']?.['property:color'], { o: check ? undefined : 0 })
    const end = shortcut
      ? text(look, shortcut, c.shortcut, it)
      : sub
        ? icon(16, c['sub-icon']?.['property:color'])
        : undefined
    return {
      ...surface(it),
      al: 'SPACE_BETWEEN',
      w: inner,
      minH: px(it['property:min-height']),
      k: [
        {
          shape: 'box',
          lay: 'row',
          gap: px(it['property:gap']),
          k: [lead, text(look, label, it, r)],
        },
        ...(end ? [end] : []),
      ],
    }
  }
  const named = {
    unchecked: ['Show grid', { check: false }],
    checked: ['Show grid', { check: true }],
    destructive: ['Delete', {}],
    'submenu-open': ['Share', { sub: true }],
  }
  const [label, opts] = named[state] ?? ['Duplicate', { shortcut: '⌘D' }]
  const l = cell.label ?? {}
  const sep = cell.separator ?? {}
  return {
    ...surface(r),
    lay: 'col',
    ca: 'MIN',
    w: W,
    k: [
      {
        shape: 'box',
        lay: 'row',
        px: px(l['property:padding-inline']),
        py: px(l['property:padding-block']),
        k: [text(look, l['property:text-transform'] === 'uppercase' ? 'EDIT' : 'Edit', l, r)],
      },
      row(cell, label, opts),
      row(rest, 'Copy', { shortcut: '⌘C' }),
      {
        shape: 'box',
        lay: 'abs',
        w: inner - 2 * (px(sep['property:margin-inline']) ?? 0),
        h: px(sep['property:height']) ?? 1,
        f: rgba(sep['property:background-color']),
      },
      row(rest, 'Archive'),
    ],
  }
}

function toaster(table, cell, id, look) {
  const t = cell.toast ?? {}
  const [variant, tone] = id.split('/')
  const inverse = variant === 'inverse'
  const fg = {
    'property:color': t['slot:foreground'],
    'property:font-size': t['property:font-size'],
  }
  const kids = []
  if (tone === 'loading')
    kids.push({ shape: 'spinner', w: 16, h: 16, f: rgba(t['slot:foreground']) })
  else if (tone !== 'neutral') kids.push(icon(16, cell.icon?.['property:color']))
  kids.push({
    shape: 'box',
    lay: 'col',
    ca: 'MIN',
    gap: 2,
    k: inverse
      ? [text(look, 'Link copied', fg, {}, { wt: 'Medium' })]
      : [
          text(look, 'Draft saved', fg, {}, { wt: 'Medium' }),
          text(look, 'Find it in Drafts.', cell.description, fg),
        ],
  })
  if (!inverse) {
    const c = cell.cancel ?? {}
    kids.push(
      surface(
        {
          'property:background-color': c['property:background-color'],
          'property:border-radius': cell.action?.['property:border-radius'],
        },
        { h: 28, px: 10, s: undefined, k: [text(look, 'Undo', c, fg, { wt: 'Medium' })] }
      )
    )
    const x = cell['close-button'] ?? {}
    kids.push(
      surface(x, {
        abs: true,
        x: -6,
        y: -6,
        w: 20,
        h: 20,
        r: 10,
        px: 0,
        py: 0,
        k: [icon(12, x['property:color'])],
      })
    )
  }
  return {
    shape: 'box',
    lay: 'row',
    al: 'MIN',
    gap: px(t['property:gap']) ?? 12,
    px: px(t['property:padding-inline']) ?? 16,
    py: px(t['property:padding-block']) ?? 12,
    w: inverse ? undefined : 320,
    r: px(t['slot:radius']),
    f: rgba(t['slot:background']),
    s: rgba(t['slot:border']),
    sw: px(t['property:border-width']) ?? 1,
    k: kids,
  }
}

/**
 * A component drawn part by part (the generic drawer): each part of the cell is one labelled box
 * stacked in a column, painted with what the cell gives it (fill, edge, corner, height, padding,
 * and its name set in the part's own colour, size, weight and face). Used where no layout of the
 * component's own has been written yet; every value still comes from the cells.
 */
function parts(table, cell, id, look) {
  const weight = value => {
    const n = Number(value)
    return n >= 600 ? 'SemiBold' : n >= 500 ? 'Medium' : 'Regular'
  }
  const face = (value, fallback) =>
    /mono/i.test(value ?? '') ? 'Geist Mono' : value ? 'Geist' : fallback
  // Text inherits its colour, size and face from the root, as it does on the web; a part with
  // no colour of its own shows the root's (or the look's ink when the root sets none).
  const root = cell.root ?? Object.values(cell)[0] ?? {}
  const text = rgba(root['property:color']) ?? ink(look)
  const first = value => (value === undefined ? undefined : px(String(value).split(' ')[0]))
  const rows = Object.entries(cell).map(([part, p]) => {
    const width = px(p['property:inline-size']) ?? px(p['property:width'])
    const height =
      px(p['property:height']) ??
      px(p['property:block-size']) ??
      px(p['property:min-height']) ??
      px(p['property:min-block-size'])
    const edge = rgba(
      p['property:border-color'] ??
        p['property:border-block-end-color'] ??
        p['property:border-inline-end-color'] ??
        p['property:outline-color']
    )
    const fill = rgba(p['property:background-color'])
    const pad = first(p['property:padding'])
    // A part with neither fill nor edge draws nothing of its own on the web; the sheet outlines
    // it with a dashed hairline in the text colour so its place in the anatomy still reads.
    const ghost = !fill && !edge
    const label = {
      shape: 'text',
      c: part,
      f: rgba(p['property:color']) ?? text,
      z: px(p['property:font-size']) ?? px(root['property:font-size']) ?? 12,
      lh: px(p['property:line-height']),
      font: face(p['property:font-family'] ?? root['property:font-family'], fontFor(look)),
      wt: weight(p['property:font-weight']),
    }
    const paint = {
      n: part,
      h: height,
      r: px(p['property:border-radius']),
      f: fill,
      s: ghost ? [text[0], text[1], text[2], 0.35] : edge,
      sw: ghost ? 1 : edge ? (px(p['property:border-width']) ?? 1) : undefined,
      dash: ghost || undefined,
      o: num(p['property:opacity']),
    }
    // A part too small to hold its name (a dot, a glyph, a handle) is drawn at its size beside it.
    if (width > 0 && width < 56 && height > 0)
      return {
        shape: 'box',
        lay: 'row',
        gap: 8,
        n: `${part} row`,
        k: [
          { shape: 'box', lay: 'row', ...paint, w: width },
          { ...label, z: 12, lh: undefined },
        ],
      }
    return {
      shape: 'box',
      lay: 'row',
      ...paint,
      minW: width ?? px(p['property:min-width']) ?? 96,
      px: px(p['property:padding-inline']) ?? pad ?? 8,
      py: height === undefined ? (px(p['property:padding-block']) ?? pad ?? 4) : 0,
      k: [label],
    }
  })
  return { shape: 'box', lay: 'col', gap: 4, al: 'MIN', ca: 'MIN', k: rows }
}

/** The box, with its check or dash where the state shows one. */
function checkbox(table, cell, id, look) {
  const root = cell.root
  const mark = cell.indicator ?? {}
  const size = px(root['slot:size'])
  const shown = has(id, 'checked') || has(id, 'indeterminate')
  const box = {
    shape: 'box',
    lay: 'row',
    w: size,
    h: size,
    r: px(root['property:border-radius']),
    f:
      (shown && rgba(mark['property:background-color'])) || rgba(root['property:background-color']),
    s: rgba(root['property:border-color']),
    sw: 1,
    o: num(root['property:opacity']),
    k: shown
      ? [
          {
            shape: 'text',
            c: has(id, 'indeterminate') ? '–' : '✓',
            f: rgba(mark['property:color']) ?? ink(look),
            z: px(root['slot:glyph-size']) ?? 12,
            font: 'Inter',
            wt: 'Regular',
          },
        ]
      : [],
  }
  return { ...box, ring: ringOf(table, cell, id, look, 'root') }
}

const DRAWERS = {
  checkbox,
  button,
  badge,
  switch: switchDrawer,
  radio,
  accordion,
  alert,
  amount,
  'chat-message': chatMessage,
  'destination-link': destinationLink,
  empty,
  field,
  'load-more-trigger': loadMore,
  message,
  'page-title': pageTitle,
  progress,
  'segmented-control': segmented,
  select,
  skeleton,
  slider,
  steps,
  'tab-bar': tabBar,
  tabs,
  toggle,
  dialog: (table, cell, id, look) => overlay(table, cell, id, look),
  'alert-dialog': (table, cell, id, look) => overlay(table, cell, id, look, { alert: true }),
  textarea: (table, cell, id, look) => textField(table, cell, id, look, { multi: true }),
  input: textField,
  'search-field': (table, cell, id, look) => textField(table, cell, id, look, { search: true }),
  'toggle-group': toggleGroup,
  carousel,
  avatar,
  item,
  card,
  calendar,
  'dropdown-menu': dropdownMenu,
  toaster,
}

// ---------------------------------------------------------------- sheet

/** The last commit that changed `packages/design` (short sha, `-dirty` when it has local changes). */
export function sourceStamp() {
  const git = args => execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim()
  try {
    const sha = git(['log', '-1', '--format=%h', '--', 'packages/design'])
    const dirty = git(['status', '--porcelain', '--', 'packages/design']) ? '-dirty' : ''
    return `${sha}${dirty}`
  } catch {
    return 'unknown'
  }
}

/**
 * One component's sheet: rows are the cell ids without their state (the instance), columns the
 * states in the order the table lists them, one board per look with its page colour. With
 * `bind`, the values a bare token gave are marked with its variable (src/bindings.mjs).
 */
export function buildSheet(name, { stamp = sourceStamp(), pageColors = {}, bind = true } = {}) {
  const table = loadTable(name)
  const draw = DRAWERS[name] ?? parts
  const ids = Object.keys(table.cells)
  const instanceOf = id => id.split('/').slice(0, -1).join('/')
  const stateOf = id => id.split('/').at(-1)
  const rows = [...new Set(ids.map(instanceOf))]
  const cols = [...new Set(ids.map(stateOf))]
  const fields = bind ? cellTokens(name, tableOf(name)) : {}
  const page = variableIndex().get('a63-surface-page')
  const boards = table.looks.map(look => ({
    look,
    bg: bind && page && pageColors[look] ? [...pageColors[look], page] : pageColors[look],
    tiles: ids.map(id => {
      const cell = cellIn(table, id, look)
      const box = draw(table, cell, id, look)
      return [
        rows.indexOf(instanceOf(id)),
        cols.indexOf(stateOf(id)),
        id,
        bind ? bindTile(box, cell, fields[id], rgba) : box,
      ]
    }),
  }))
  return {
    component: name,
    stamp,
    source: `packages/design/generated/${tableOf(name)}.cells.json`,
    axes: rows[0].split('/').length,
    rows,
    cols,
    notProjected: Object.keys(table.unevaluable ?? {}),
    notInCells: NOT_IN_CELLS[name] ?? (DRAWERS[name] ? [DRAWN, ...(EXTRA[name] ?? [])] : [GENERIC]),
    boards,
  }
}

/** --a63-surface-page per look, from the derivation table (60 looks). */
export function pageColors() {
  const d = JSON.parse(readFileSync(path.join(generated, 'derivations.json'), 'utf8'))
  const values = d.tokens['a63-surface-page']?.values ?? []
  return Object.fromEntries(d.looks.map((look, i) => [look, rgba(values[i])]))
}
