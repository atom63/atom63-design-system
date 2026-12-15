/**
 * The DTCG sources the CSS build reads, in its order (tokens, contracts, themes; by path within
 * each), keyed by the path of the copy under packages/styles/src. The design scripts read them
 * from disk, so adding, renaming or removing a theme folder never leaves a script importing a file
 * that is gone; the Figma plugin bundles the same list (apps/figma-plugin/src/sources.mjs, generated
 * from it).
 */
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const stylesSrc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../styles/src')
const GROUPS = ['tokens', 'contracts', 'themes']

/** Copy keys (`tokens/…`, `contracts/…`, `themes/…`) in the build order. */
export const orderSourceKeys = keys =>
  keys
    .filter(key => /\.(tokens|resolver)\.json$/.test(key))
    .filter(key => GROUPS.some(group => key.startsWith(`${group}/`)))
    .sort(
      (a, b) =>
        GROUPS.findIndex(g => a.startsWith(`${g}/`)) -
          GROUPS.findIndex(g => b.startsWith(`${g}/`)) || (a < b ? -1 : a > b ? 1 : 0)
    )

let cached = null

/**
 * `[key, document]` for every source, read from the copies the build reads. Read once per process,
 * on first use (`pnpm generate:design` writes the copies before anything reads them).
 */
export function readTokenSources() {
  if (cached) return cached
  const keys = GROUPS.flatMap(group =>
    readdirSync(path.join(stylesSrc, group), { recursive: true }).map(
      file => `${group}/${String(file).split(path.sep).join('/')}`
    )
  )
  cached = orderSourceKeys(keys).map(key => [
    key,
    JSON.parse(readFileSync(path.join(stylesSrc, key), 'utf8')),
  ])
  return cached
}
