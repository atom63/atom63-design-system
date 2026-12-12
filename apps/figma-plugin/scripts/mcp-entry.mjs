/**
 * The engine part of each script an agent pastes into the Figma MCP's `use_figma`. The build
 * appends a call with one chunk of the precomputed spec: it syncs (or compares) that chunk and
 * returns counts and the changes that are not "same". After a write it compares again and
 * returns what still differs (`after`), which should be nothing. `figma` is the plugin API
 * global.
 */
import { inflateSync, strFromU8 } from 'fflate'
import { sync } from '../src/sync.mjs'

/** use_figma returns are size-limited: list at most this many changes and say how many more. */
const LIMIT = 150

function summarize(report) {
  const differing = report.changes.filter(change => change.status !== 'same')
  const byCollection = {}
  for (const change of report.changes) {
    const key = change.collection || change.kind
    byCollection[key] = byCollection[key] || {}
    byCollection[key][change.status] = (byCollection[key][change.status] || 0) + 1
  }
  return {
    counts: report.counts,
    byCollection,
    warnings: report.warnings,
    changes: differing.slice(0, LIMIT),
    ...(differing.length > LIMIT ? { notListed: differing.length - LIMIT } : {}),
  }
}

/**
 * @param {string} chunk which chunk this is, for the result
 * @param {import('../src/spec.mjs').Spec} spec
 * @param {{ dryRun: boolean, prune: boolean, styles: boolean }} options
 */
export async function run(chunk, spec, options) {
  // eslint-disable-next-line no-undef -- the plugin API global
  const api = figma
  const report = await sync(spec, options, api)
  const result = { chunk, mode: options.dryRun ? 'compare' : 'sync', ...summarize(report) }
  if (!options.dryRun) result.after = summarize(await sync(spec, { ...options, dryRun: true }, api))
  return result
}

/**
 * `run` with the chunk packed: its JSON deflated and in base64 (see scripts/build.mjs). The
 * script checks the data's checksum before it calls this.
 */
export function runPacked(chunk, data, options) {
  // eslint-disable-next-line no-undef -- the plugin API global
  const spec = JSON.parse(strFromU8(inflateSync(figma.base64Decode(data))))
  return run(chunk, spec, options)
}
