/**
 * Builds the review-sheet scripts an agent runs through the Figma MCP's `use_figma`
 * (src/sheets.mjs computes the boxes, scripts/sheets-entry.mjs draws them). use_figma takes at
 * most 50000 characters and has no network, so each script is the drawer plus the boards that
 * fit, colours shared through a palette. Run a component's scripts in order: the first one
 * clears the page's previous sheet and draws the header.
 *
 *   node scripts/build-sheets.mjs [component…]   # dist/sheets/<component>-NN.js, spec-NN.js
 *
 * The spec sheets (src/spec-sheets.mjs) go several components to a script, `spec-NN.js`: one
 * board per component with its intent, anatomy, states, behaviour, outcomes, motion and contract.
 */
import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import { deflateRawSync } from 'node:zlib'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { checksum } from './checksum.mjs'
import { buildSheet, pageColors, SHEETS, sourceStamp, tableOf } from '../src/sheets.mjs'
import { buildSpecSheet, SPECS } from '../src/spec-sheets.mjs'

/**
 * Characters per script. use_figma takes 50000, but an agent reads each script before it sends
 * it and tool output is cut near 30000, so the sheets stay under that.
 */
export const SHEET_CHARS = 30000

/**
 * Layers per script. Figma draws about 150 a second, use_figma is cut off after 60 seconds, and a
 * call that runs on for minutes is rolled back whole. One board can hold more; it goes alone.
 */
export const SHEET_LAYERS = 5000
const layersOf = box => (box.k ?? []).reduce((n, k) => n + layersOf(k), 1)
const layersIn = board => board.tiles.reduce((n, [, , box]) => n + layersOf(box) + 1, 0)

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const repo = path.resolve(root, '../..')

async function drawer() {
  const result = await build({
    entryPoints: [path.join(root, 'scripts/sheets-entry.mjs')],
    bundle: true,
    format: 'iife',
    globalName: 'a63Sheets',
    target: 'es2017',
    platform: 'neutral',
    minify: true,
    legalComments: 'none',
    write: false,
  })
  return result.outputFiles[0].text
}

/**
 * Packs boards for a script: colours become indexes into one palette, defaults are dropped (text
 * `c`, `font`, `wt`; box `lay: row`), and each distinct tile is listed once in `boxes`,
 * tiles naming it by index.
 */
function encode(boards, { label }) {
  const palette = []
  const index = new Map()
  const color = c => {
    if (!c) return undefined
    const key = c.join(',')
    if (!index.has(key)) index.set(key, palette.push(c) - 1)
    return index.get(key)
  }
  const SHAPES = { text: 'T', icon: 'I', spinner: 'S' }
  const visit = (box, font) => {
    const out = { ...box }
    for (const key of ['f', 's']) if (key in out) out[key] = color(out[key])
    if (out.ring) out.ring = [color(out.ring.c), out.ring.w, ...(out.ring.o ? [out.ring.o] : [])]
    if (out.k) out.k = out.k.map(k => visit(k, font))
    if (out.shape === 'box') delete out.shape
    else if (out.shape) out.shape = SHAPES[out.shape]
    if (out.c === label) delete out.c
    if (out.font === font) delete out.font
    if (out.wt === 'Medium') delete out.wt
    if (out.lay === 'row') delete out.lay
    for (const [k, v] of Object.entries(out)) if (v === undefined || v === false) delete out[k]
    return out
  }
  return boards
    .map(b => {
      const font = b.look.startsWith('terminal/') ? 'Geist Mono' : 'Geist'
      return {
        look: b.look,
        bg: color(b.bg),
        font,
        tiles: b.tiles.map(([row, col, , box]) => [row, col, visit(box, font)]),
      }
    })
    .map(b => ({ ...b, palette }))
}

/**
 * The most common value of each key over a sheet's tile boxes (`box`) and their text parts
 * (`text`); `pack` leaves those out of every box and the drawer puts them back.
 */
function defaultsOf(boards) {
  const tally = { box: {}, text: {} }
  const totals = { box: 0, text: 0 }
  const count = (kind, box) => {
    totals[kind]++
    for (const [k, v] of Object.entries(box)) {
      if (k === 'k' || k === 'shape') continue
      const key = JSON.stringify(v)
      tally[kind][k] ??= {}
      tally[kind][k][key] = (tally[kind][k][key] ?? 0) + 1
    }
  }
  for (const b of boards)
    for (const [, , box] of b.tiles) {
      count('box', box)
      for (const child of box.k ?? []) if (child.shape === 'T') count('text', child)
    }
  const pick = kind =>
    Object.fromEntries(
      Object.entries(tally[kind]).flatMap(([k, values]) => {
        const [best, n] = Object.entries(values).sort((x, y) => y[1] - x[1])[0]
        // Only a value most boxes hold: a rare key as a default costs a `_` in every other box.
        return n * 2 > totals[kind] ? [[k, JSON.parse(best)]] : []
      })
    )
  return { box: pick('box'), text: pick('text') }
}

const NONE = '_'

/** A box without the keys that hold the default value; a default the box lacks is `_`. */
function strip(box, defaults) {
  const d = box.shape === 'T' ? defaults.text : box.shape ? {} : defaults.box
  const out = {}
  for (const [k, v] of Object.entries(box)) {
    if (k === 'k') out.k = v.map(child => strip(child, defaults))
    else if (!(k in d) || JSON.stringify(d[k]) !== JSON.stringify(v)) out[k] = v
  }
  for (const k of Object.keys(d)) if (!(k in box)) out[k] = NONE
  return out
}

/** One script's boards: the distinct tile boxes once, tiles as [row, col, box index]. */
function pack(boards, defaults) {
  const boxes = []
  const seen = new Map()
  const out = boards.map(({ palette, ...b }) => ({
    ...b,
    tiles: b.tiles.map(([row, col, full]) => {
      const box = strip(full, defaults)
      const key = JSON.stringify(box)
      if (!seen.has(key)) seen.set(key, boxes.push(box) - 1)
      return [row, col, seen.get(key)]
    }),
  }))
  return { defaults, boxes, boards: out }
}

/** A generous width for one column: the widest tile, estimated from its text. */
function columnWidth(boards, cols = []) {
  const width = box => {
    if (box.shape === 'text') return box.c.length * (box.z || 13) * 0.62
    if (box.shape === 'icon' || box.shape === 'spinner') return box.w
    const kids = (box.k || []).filter(k => !k.abs && k.shape !== undefined)
    const inner =
      box.lay === 'col'
        ? Math.max(0, ...kids.map(width))
        : kids.reduce((n, k) => n + width(k), 0) + (box.gap || 0) * Math.max(0, kids.length - 1)
    const w = box.w ?? inner + 2 * (box.px || 0)
    return Math.max(w, box.minW || 0) + (box.ring ? 2 * box.ring.w : 0)
  }
  let max = 0
  for (const b of boards) for (const [, , , box] of b.tiles) max = Math.max(max, width(box))
  // A column is also at least as wide as its state label (11px UI text), so labels never overlap.
  const label = Math.max(0, ...cols.map(col => col.length * 11 * 0.62))
  return Math.max(96, Math.ceil((max + 32) / 8) * 8, Math.ceil((label + 4) / 8) * 8)
}

/** The text a component's label shows. */
const LABELS = { button: 'Button', badge: 'Badge' }

export const title = name =>
  name.replace(/(^|-)(\w)/g, (_, s, c) => (s ? ' ' : '') + c.toUpperCase())

/**
 * The drawer is stored in the file once (`sheets-00-drawer.js`, shared plugin data on the
 * document) and each sheet script loads it by its hash, so a sheet script carries data only.
 */
export const DRAWER_KEY = ['atom63', 'sheets-drawer']

export function loaderFor(code) {
  const hash = createHash('sha256').update(code).digest('hex').slice(0, 12)
  const [ns, key] = DRAWER_KEY
  const install =
    `// Atom63 review sheets: stores the drawer (${hash}) in this file. Run once per drawer change.\n` +
    `const code = [\n${(code.match(/[\s\S]{1,120}/g) ?? []).map(l => JSON.stringify(l)).join(',\n')}\n].join('');\n` +
    `const sum = (${checksum.toString()})(code);\n` +
    `if (sum !== ${JSON.stringify(checksum(code))}) throw new Error('The drawer is damaged: ' + sum);\n` +
    `figma.root.setSharedPluginData(${JSON.stringify(ns)}, ${JSON.stringify(key)}, ${JSON.stringify(`${hash}\n`)} + code);\n` +
    `return { drawer: ${JSON.stringify(hash)} };\n`
  const load =
    `const stored = figma.root.getSharedPluginData(${JSON.stringify(ns)}, ${JSON.stringify(key)});\n` +
    `if (!stored.startsWith(${JSON.stringify(`${hash}\n`)})) throw new Error('Run dist/sheets/00-drawer.js first: this file holds another drawer');\n` +
    `const a63Sheets = new Function(stored.slice(${hash.length + 1}) + '\\nreturn a63Sheets')();\n`
  return { hash, install, load }
}

/** The lines that load the stored drawer as `a63Sheets`. */
export const drawerLoader = async () => loaderFor(await drawer()).load

export async function buildSheetScripts(names = SHEETS) {
  const { install, load: code } = loaderFor(await drawer())
  const stamp = sourceStamp()
  const date = new Date().toISOString().slice(0, 10)
  const colors = pageColors()
  const out = [['00-drawer.js', install, []]]
  for (const name of names) {
    const sheet = buildSheet(name, { stamp, pageColors: colors })
    const recipe = JSON.parse(
      readFileSync(
        path.join(repo, `packages/design/components/${tableOf(name)}/recipe.json`),
        'utf8'
      )
    )
    const meta = {
      component: name,
      page: title(name),
      title: `${title(name)} — golden cells`,
      source: sheet.source,
      stamp,
      date,
      rows: sheet.rows,
      cols: sheet.cols,
      colW: columnWidth(sheet.boards, sheet.cols),
      label: LABELS[name],
      axisNames: (recipe.axes ?? []).join(' / ') || 'axes',
      notProjected: sheet.notProjected,
      notInCells: sheet.notInCells,
    }
    const boards = encode(sheet.boards, { label: LABELS[name] })
    const palette = boards[0]?.palette ?? []
    const defaults = defaultsOf(boards)
    // The boards and palette travel deflated, in base64: a fifth to a tenth of their JSON.
    const data = packed =>
      deflateRawSync(JSON.stringify([packed, palette]), { level: 9 }).toString('base64')
    // The data goes one line per 120 characters, with its checksum, so a script pasted by hand
    // that lost or repeated a run of base64 stops with a clear error before it draws anything.
    const script = (part, total, packed, header) => {
      const text = data(packed)
      const lines = text.match(/.{1,120}/g) ?? []
      return (
        `// Atom63 review sheet: ${name} ${part}/${total} from ${sheet.source} at ${stamp}. Generated by apps/figma-plugin/scripts/build-sheets.mjs; run in order.\n` +
        code +
        `const data = [\n${lines.map(l => JSON.stringify(l)).join(',\n')}\n].join('');\n` +
        `const sum = (${checksum.toString()})(data);\n` +
        `if (sum !== ${JSON.stringify(checksum(text))}) throw new Error('Sheet data is damaged: ' + sum);\n` +
        `return await a63Sheets.runPacked(${JSON.stringify(meta)}, data, ${JSON.stringify({ header })});\n`
      )
    }
    const size = chunk => script(0, 0, pack(chunk, defaults), true).length
    const chunks = [[]]
    for (const board of boards) {
      const last = chunks[chunks.length - 1]
      const next = [...last, board]
      const layers = next.reduce((n, b) => n + layersIn(b), 0)
      if (last.length && (layers > SHEET_LAYERS || size(next) > SHEET_CHARS)) chunks.push([board])
      else last.push(board)
    }
    for (const chunk of chunks)
      if (size(chunk) > SHEET_CHARS) throw new Error(`${name}: one board is larger than a script`)
    chunks.forEach((chunk, i) => {
      const n = String(i + 1).padStart(2, '0')
      out.push([
        `${name}-${n}.js`,
        script(i + 1, chunks.length, pack(chunk, defaults), i === 0),
        chunk,
      ])
    })
  }
  return out
}

/**
 * The spec-sheet scripts: as many components' specs per script as fit, each drawn on its own
 * page. They load the same stored drawer as the cells sheets.
 */
/** Components per spec script: a few hundred text layers each keeps a use_figma call quick. */
export const SPECS_PER_SCRIPT = 8

export async function buildSpecScripts(names = SPECS) {
  const { load: code } = loaderFor(await drawer())
  const meta = { stamp: sourceStamp(), date: new Date().toISOString().slice(0, 10) }
  const sheets = names.map(name => {
    const spec = buildSpecSheet(name)
    return {
      ...spec,
      page: title(name),
      title: title(name),
      cells: SHEETS.includes(name),
    }
  })
  const script = (part, chunk) => {
    const text = deflateRawSync(JSON.stringify(chunk), { level: 9 }).toString('base64')
    const lines = text.match(/.{1,120}/g) ?? []
    return (
      `// Atom63 spec sheets ${part}: ${chunk.map(s => s.component).join(', ')} at ${meta.stamp}. Generated by apps/figma-plugin/scripts/build-sheets.mjs.\n` +
      code +
      `const data = [\n${lines.map(l => JSON.stringify(l)).join(',\n')}\n].join('');\n` +
      `const sum = (${checksum.toString()})(data);\n` +
      `if (sum !== ${JSON.stringify(checksum(text))}) throw new Error('Sheet data is damaged: ' + sum);\n` +
      `return await a63Sheets.runSpecs(${JSON.stringify(meta)}, data);\n`
    )
  }
  const chunks = [[]]
  for (const sheet of sheets) {
    const last = chunks[chunks.length - 1]
    if (
      last.length &&
      (last.length >= SPECS_PER_SCRIPT || script('00', [...last, sheet]).length > SHEET_CHARS)
    )
      chunks.push([sheet])
    else last.push(sheet)
  }
  return chunks.map((chunk, i) => {
    const n = String(i + 1).padStart(2, '0')
    const text = script(n, chunk)
    if (text.length > SHEET_CHARS)
      throw new Error(`spec ${chunk[0].component} is larger than a script`)
    return [`spec-${n}.js`, text, chunk.map(s => ({ look: s.component }))]
  })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = path.join(root, 'dist/sheets')
  rmSync(dist, { recursive: true, force: true })
  mkdirSync(dist, { recursive: true })
  const names = process.argv.slice(2)
  const cells = names.length ? names.filter(n => SHEETS.includes(n)) : SHEETS
  const specs = names.length ? names.filter(n => SPECS.includes(n)) : SPECS
  for (const [file, text, chunk] of [
    ...(await buildSheetScripts(cells)),
    ...(specs.length ? await buildSpecScripts(specs) : []),
  ]) {
    writeFileSync(path.join(dist, file), text)
    process.stdout.write(
      `dist/sheets/${file}: ${text.length} chars — ${chunk.map(b => b.look).join(', ')}\n`
    )
  }
}
