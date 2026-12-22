/**
 * Builds the whole review file: the token sync, every sheet, the renders and the index, with the
 * carrier picture that takes the scripts to Figma (scripts/carrier.mjs).
 *
 *   node scripts/build-review.mjs   # dist/review/scripts.png, renders-N.png, install.js; run build-renders first
 *
 * See "Refresh the review file" in the README for the calls.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { buildScripts } from './build.mjs'
import { buildSheetScripts, buildSpecScripts, drawerLoader, title } from './build-sheets.mjs'
import { carrierPng, readCarrier } from './carrier.mjs'
import { reviewIndex } from '../src/review-index.mjs'
import { sourceStamp } from '../src/sheets.mjs'
import { buildSpec } from '../src/spec.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
/** `upload_assets` takes 10 MB a picture. */
const CARRIER_BYTES = 9_500_000

const metaNow = () => ({ stamp: sourceStamp(), date: new Date().toISOString().slice(0, 10) })

/** Every script of the review file, by name. */
export async function buildReview() {
  const meta = metaNow()
  const load = await drawerLoader()
  const files = {}
  for (const [file, text] of await buildScripts(buildSpec())) files[`tokens/${file}`] = text
  for (const [file, text] of [...(await buildSheetScripts()), ...(await buildSpecScripts())])
    files[file] = text
  files['edits.js'] = `${load}return await a63Sheets.runEdits();\n`
  files['index.js'] =
    `${load}return await a63Sheets.runIndex(${JSON.stringify(meta)}, ${JSON.stringify(reviewIndex({ ...meta, title }))});\n`
  return files
}

/**
 * The render boards with their atlases, in carriers of their own: `render.js` and the pictures it
 * places, so an image is made and used in one call.
 */
export async function renderCarriers(renders, read) {
  const load = await drawerLoader()
  const groups = [{ sheets: [], files: {}, size: 0 }]
  for (const sheet of renders) {
    const atlases = sheet.atlases.map(a => [a.file, read(a.file)])
    const size = atlases.reduce((n, [, bytes]) => n + bytes.length, 0)
    if (groups.at(-1).sheets.length && groups.at(-1).size + size > CARRIER_BYTES)
      groups.push({ sheets: [], files: {}, size: 0 })
    const group = groups.at(-1)
    group.sheets.push(sheet)
    Object.assign(group.files, Object.fromEntries(atlases))
    group.size += size
  }
  return groups.map(({ sheets, files }) => ({
    'render.js':
      `${load}const hashes = {};\n` +
      `for (const file of carrier.names) if (/\\.png$/.test(file)) hashes[file] = figma.createImage(carrier.bytes(file)).hash;\n` +
      `return await a63Sheets.runRenders(${JSON.stringify(metaNow())}, ${JSON.stringify(sheets)}, hashes);\n`,
    ...files,
  }))
}

/** The stored runner: runs `names` in order from the carrier picture with image hash `hash`. */
const RUN = `return (async () => {
const readCarrier = ${readCarrier.toString()};
const carrier = readCarrier(await figma.getImageByHash(hash).getBytesAsync());
const out = {};
for (const name of names) {
  const start = Date.now();
  const result = await new Function('figma', 'carrier', 'return (async () => {' + carrier.text(name) + '\\n})()')(figma, carrier);
  out[name] = Object.assign({ ms: Date.now() - start }, result);
}
return out;
})()`

/** What an agent pastes into use_figma once; after it, each call is one line (README). */
export const INSTALL =
  `figma.root.setSharedPluginData('atom63', 'runner', ${JSON.stringify(RUN)});\n` +
  `return figma.root.getSharedPluginData('atom63', 'runner').length;\n`

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const manifest = path.join(root, 'dist/renders/renders.json')
  const renders = existsSync(manifest) ? JSON.parse(readFileSync(manifest, 'utf8')) : []
  const dist = path.join(root, 'dist/review')
  rmSync(dist, { recursive: true, force: true })
  mkdirSync(dist, { recursive: true })
  const files = await buildReview()
  const write = (name, carried) => {
    const png = carrierPng(carried)
    writeFileSync(path.join(dist, name), png)
    process.stdout.write(`dist/review/${name}: ${png.length} bytes\n`)
  }
  writeFileSync(path.join(dist, 'install.js'), INSTALL)
  write('scripts.png', files)
  const read = file => readFileSync(path.join(root, 'dist/renders', file))
  ;(await renderCarriers(renders, read)).forEach((carried, i) =>
    write(`renders-${i + 1}.png`, carried)
  )
  process.stdout.write(`${Object.keys(files).join(' ')}\n`)
}
