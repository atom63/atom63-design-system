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
export const SHEETS = ['button', 'badge', 'switch', 'radio']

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

const DRAWERS = { button, badge, switch: switchDrawer, radio }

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
    notInCells: NOT_IN_CELLS[name] ?? [],
    boards,
  }
}

/** --a63-surface-page per look, from the derivation table (60 looks). */
export function pageColors() {
  const d = JSON.parse(readFileSync(path.join(generated, 'derivations.json'), 'utf8'))
  const values = d.tokens['a63-surface-page']?.values ?? []
  return Object.fromEntries(d.looks.map((look, i) => [look, rgba(values[i])]))
}
