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
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { cellIn } from '../../../packages/design/lib/recipe.mjs'
import { evalAs, toRgba } from './css.mjs'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const generated = path.join(repo, 'packages/design/generated')

/** The components with a drawer, in sheet order. */
export const SHEETS = [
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
]

/** Values a drawer uses that the cells table does not carry, per component. */
export const NOT_IN_CELLS = {
  button: [
    'label font family: Geist, Geist Mono in terminal (--a63-control-font-family, native CSS)',
    'label font weight 500 (--a63-control-font-weight, native CSS)',
    'icon glyph: a placeholder circle at slot:icon-size',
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
const EXTRA = {
  amount: ['text colour: inherited from the page, not in the cells'],
  slider: [
    'thumb fill white with an indicator-coloured border (thumb colours are not in the cells)',
  ],
  skeleton: ['sizes of the block, text and circle samples'],
}

export function loadTable(name) {
  return JSON.parse(readFileSync(path.join(generated, `${name}.cells.json`), 'utf8'))
}

const px = value => {
  if (value === undefined || value === null) return undefined
  const m = /^(-?[\d.]+)px$/.exec(String(value).trim())
  return m ? Number(m[1]) : undefined
}
const num = value => (value === undefined ? undefined : Number(value))

/** A CSS colour as Figma's sRGB 0–1 with alpha, rounded; undefined for none or unparsable. */
export function rgba(text) {
  if (!text || text === 'none') return undefined
  try {
    const { r, g, b, a } = toRgba(evalAs('COLOR', text))
    const q = v => Math.round(v * 10000) / 10000
    return [q(r), q(g), q(b), q(a)]
  } catch {
    return undefined
  }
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
  return {
    shape: 'box',
    lay: tile ? 'col' : 'row',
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
  return { c: rgba(color), w: width }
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

const DRAWERS = {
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
}

// ---------------------------------------------------------------- sheet

/** The source commit the sheet is drawn from (short sha, `-dirty` when the tree has changes). */
export function sourceStamp() {
  const git = args => execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim()
  try {
    const sha = git(['rev-parse', '--short', 'HEAD'])
    const dirty = git(['status', '--porcelain', '--', 'packages/design']) ? '-dirty' : ''
    return `${sha}${dirty}`
  } catch {
    return 'unknown'
  }
}

/**
 * One component's sheet: rows are the cell ids without their state (the instance), columns the
 * states in the order the table lists them, one board per look with its page colour.
 */
export function buildSheet(name, { stamp = sourceStamp(), pageColors = {} } = {}) {
  const table = loadTable(name)
  const draw = DRAWERS[name]
  if (!draw) throw new Error(`no Figma drawer for ${name}`)
  const ids = Object.keys(table.cells)
  const instanceOf = id => id.split('/').slice(0, -1).join('/')
  const stateOf = id => id.split('/').at(-1)
  const rows = [...new Set(ids.map(instanceOf))]
  const cols = [...new Set(ids.map(stateOf))]
  const boards = table.looks.map(look => ({
    look,
    bg: pageColors[look],
    tiles: ids.map(id => [
      rows.indexOf(instanceOf(id)),
      cols.indexOf(stateOf(id)),
      id,
      draw(table, cellIn(table, id, look), id, look),
    ]),
  }))
  return {
    component: name,
    stamp,
    source: `packages/design/generated/${name}.cells.json`,
    axes: rows[0].split('/').length,
    rows,
    cols,
    notProjected: Object.keys(table.unevaluable ?? {}),
    notInCells: NOT_IN_CELLS[name] ?? [DRAWN, ...(EXTRA[name] ?? [])],
    boards,
  }
}

/** --a63-surface-page per look, from the derivation table (60 looks). */
export function pageColors() {
  const d = JSON.parse(readFileSync(path.join(generated, 'derivations.json'), 'utf8'))
  const values = d.tokens['a63-surface-page']?.values ?? []
  return Object.fromEntries(d.looks.map((look, i) => [look, rgba(values[i])]))
}
