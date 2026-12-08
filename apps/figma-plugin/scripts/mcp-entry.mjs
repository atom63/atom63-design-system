/**
 * The script an agent pastes into the Figma MCP's `use_figma`: builds the spec from the bundled
 * token sources, syncs (or compares), and returns counts and the changes that are not "same".
 * After a write it compares again and returns what still differs (`after`), which should be
 * nothing. `figma` is the plugin API global.
 */
import { buildSpec } from '../src/spec.mjs'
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

/** @param {{ dryRun: boolean, prune: boolean, styles: boolean }} options */
export async function run(options) {
  const spec = buildSpec()
  // eslint-disable-next-line no-undef -- the plugin API global
  const api = figma
  const report = await sync(spec, options, api)
  const result = { mode: options.dryRun ? 'compare' : 'sync', options, ...summarize(report) }
  if (!options.dryRun) result.after = summarize(await sync(spec, { ...options, dryRun: true }, api))
  return result
}
