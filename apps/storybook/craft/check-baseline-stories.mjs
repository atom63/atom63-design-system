/**
 * Fails when the runtime craft baseline lists a story that no longer exists.
 *
 * The craft reporter (craft/node.ts) makes the same check at the end of a run
 * of every story, but CI runs the stories in shards, and no shard sees them
 * all. The built Storybook's index.json lists every story, with the tags the
 * Vitest addon selects tests by, so this reads the full set from there.
 *
 * Needs `pnpm --filter @atom63/storybook build` first.
 *
 * Usage: node craft/check-baseline-stories.mjs
 */
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const indexPath = path.join(dirname, '../storybook-static/index.json')
const baselinePath = path.join(
  dirname,
  '../../../docs/design-system/audits/runtime-craft-baseline.json'
)

if (!existsSync(indexPath)) {
  process.stderr.write('No Storybook build. Run `pnpm --filter @atom63/storybook build` first.\n')
  process.exit(1)
}

const { entries } = JSON.parse(readFileSync(indexPath, 'utf8'))
// The Vitest addon turns every story tagged `test` into a test, as the craft project runs them.
const tested = new Set(
  Object.values(entries)
    .filter(entry => entry.type === 'story' && entry.tags?.includes('test'))
    .map(entry => entry.id)
)
const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'))
const gone = Object.keys(baseline).filter(storyId => !tested.has(storyId))

if (gone.length > 0) {
  process.stderr.write(
    'Runtime craft: the baseline lists stories that no longer exist. ' +
      'Rewrite it with CRAFT_WRITE_BASELINE=1:\n' +
      gone.map(storyId => `  ${storyId}`).join('\n') +
      '\n'
  )
  process.exit(1)
}
process.stdout.write(
  `Runtime craft: every story the baseline lists exists (${Object.keys(baseline).length} of ${tested.size} stories).\n`
)
