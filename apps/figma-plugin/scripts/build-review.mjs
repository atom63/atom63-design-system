/**
 * Builds the whole review file: the token sync, every sheet, the renders and the index, with the
 * carrier picture that takes the scripts to Figma (scripts/carrier.mjs).
 *
 *   node scripts/build-review.mjs   # dist/review/carrier.png, runner.js; run build-renders first
 *
 * See "Refresh the review file" in the README for the calls.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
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
/** Render boards per script. */
const RENDERS_PER_SCRIPT = 12

export async function buildReview({ renders = [] } = {}) {
  const meta = { stamp: sourceStamp(), date: new Date().toISOString().slice(0, 10) }
  const load = await drawerLoader()
  const files = {}
  for (const [file, text] of await buildScripts(buildSpec())) files[`tokens/${file}`] = text
  for (const [file, text] of [...(await buildSheetScripts()), ...(await buildSpecScripts())])
    files[file] = text
  files['edits.js'] = `${load}return await a63Sheets.runEdits();\n`
  for (let i = 0; i < renders.length; i += RENDERS_PER_SCRIPT) {
    const n = String(i / RENDERS_PER_SCRIPT + 1).padStart(2, '0')
    files[`render-${n}.js`] =
      `${load}const hashes = JSON.parse(figma.root.getSharedPluginData('atom63', 'render-hashes'));\n` +
      `return await a63Sheets.runRenders(${JSON.stringify(meta)}, ${JSON.stringify(renders.slice(i, i + RENDERS_PER_SCRIPT))}, hashes);\n`
  }
  files['index.js'] =
    `${load}return await a63Sheets.runIndex(${JSON.stringify(meta)}, ${JSON.stringify(reviewIndex({ ...meta, title }))});\n`
  return files
}

/** The use_figma snippet: `NAMES` run in order from the carrier picture `HASH`. */
export const RUNNER = `const HASH = '<image hash>'; const NAMES = ['edits.js'];
${readCarrier.toString()}
const files = readCarrier(await figma.getImageByHash(HASH).getBytesAsync());
const out = {};
for (const name of NAMES) {
  if (!files[name]) throw new Error('No script ' + name + '; there are: ' + Object.keys(files).join(' '));
  out[name] = await new Function('figma', 'return (async () => {' + files[name] + '\\n})()')(figma);
}
return out;
`

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const manifest = path.join(root, 'dist/renders/renders.json')
  const renders = existsSync(manifest) ? JSON.parse(readFileSync(manifest, 'utf8')) : []
  const files = await buildReview({ renders })
  const dist = path.join(root, 'dist/review')
  mkdirSync(dist, { recursive: true })
  const png = carrierPng(files)
  writeFileSync(path.join(dist, 'carrier.png'), png)
  writeFileSync(path.join(dist, 'runner.js'), RUNNER)
  process.stdout.write(
    `dist/review/carrier.png: ${png.length} bytes, ${Object.keys(files).length} scripts\n${Object.keys(files).join(' ')}\n`
  )
}
