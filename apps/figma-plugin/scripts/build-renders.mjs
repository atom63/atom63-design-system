/**
 * Packs each component's visual baselines (src/renders.mjs) into atlas pictures for the review
 * file: every story cropped to what it draws, on shelves, at most 4096px a side (Figma scales a
 * larger picture down).
 *
 *   node scripts/build-renders.mjs [component…]   # dist/renders/<component>-N.png, renders.json
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { PNG } from 'pngjs'
import { title } from './build-sheets.mjs'
import { fileOf, labelOf, RENDERED, storiesOf } from '../src/renders.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const MAX = 4096
/** Kept under `upload_assets`' 10 MB for photographs. */
const MAX_H = 2560
/** Where a row of stories wraps on the board. */
const BOARD_W = 2700
const PAD = 16

/** The box around everything that differs from the corner's colour, with some air. */
export function inkBox({ width, height, data }) {
  const same = i =>
    Math.abs(data[i] - data[0]) < 4 &&
    Math.abs(data[i + 1] - data[1]) < 4 &&
    Math.abs(data[i + 2] - data[2]) < 4
  let [x0, y0, x1, y1] = [width, height, -1, -1]
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (!same((y * width + x) * 4)) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
  if (x1 < 0) return { x: 0, y: 0, w: width, h: height }
  const x = Math.max(0, x0 - PAD)
  const y = Math.max(0, y0 - PAD)
  return { x, y, w: Math.min(width, x1 + 1 + PAD) - x, h: Math.min(height, y1 + 1 + PAD) - y }
}

/** Crops placed on shelves: atlases with their size, and each tile's place in one. */
export function pack(crops) {
  const atlases = [{ w: 0, h: 0 }]
  const tiles = []
  let [x, y, shelf] = [0, 0, 0]
  for (const c of crops) {
    if (x + c.w > MAX) [x, y, shelf] = [0, y + shelf, 0]
    if (y + c.h > MAX_H) {
      atlases.push({ w: 0, h: 0 })
      ;[x, y, shelf] = [0, 0, 0]
    }
    const atlas = atlases.at(-1)
    tiles.push({ ...c, atlas: atlases.length - 1, x, y })
    x += c.w
    shelf = Math.max(shelf, c.h)
    atlas.w = Math.max(atlas.w, x)
    atlas.h = Math.max(atlas.h, y + shelf)
  }
  return { atlases, tiles }
}

function buildRender(name, dist) {
  const shots = storiesOf(name).map(story => {
    const png = PNG.sync.read(readFileSync(fileOf(story)))
    const box = inkBox(png)
    // A long page shows its top; the rest is in Storybook.
    const cut = box.h > MAX_H
    return { story, png, box: { ...box, h: Math.min(box.h, MAX_H) }, cut }
  })
  const { atlases, tiles } = pack(shots.map(s => ({ ...s, w: s.box.w, h: s.box.h })))
  const files = atlases.map(({ w, h }, i) => {
    const out = new PNG({ width: w, height: h })
    for (const t of tiles)
      if (t.atlas === i) PNG.bitblt(t.png, out, t.box.x, t.box.y, t.w, t.h, t.x, t.y)
    const file = `${name}-${i + 1}.png`
    writeFileSync(path.join(dist, file), PNG.sync.write(out, { colorType: 2, deflateLevel: 6 }))
    return { file, size: [w, h] }
  })
  const lines = [[]]
  let used = 0
  for (const { story, cut, atlas, x, y, w, h } of tiles) {
    if (used && used + w > BOARD_W) {
      lines.push([])
      used = 0
    }
    const label = `${labelOf(name, story)}${cut ? ` (top ${MAX_H}px)` : ''}`
    lines.at(-1).push({ story, label, atlas, x, y, w, h })
    used += w + 32
  }
  return { component: name, page: title(name), title: title(name), atlases: files, lines }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = path.join(root, 'dist/renders')
  const names = process.argv.slice(2)
  if (!names.length) rmSync(dist, { recursive: true, force: true })
  mkdirSync(dist, { recursive: true })
  const sheets = (names.length ? names.filter(n => RENDERED.includes(n)) : RENDERED).map(name =>
    buildRender(name, dist)
  )
  writeFileSync(path.join(dist, 'renders.json'), JSON.stringify(sheets))
  const files = sheets.flatMap(s => s.atlases)
  process.stdout.write(`dist/renders: ${sheets.length} components, ${files.length} atlases\n`)
}
