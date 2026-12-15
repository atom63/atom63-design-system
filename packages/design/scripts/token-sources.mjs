/**
 * The token sources: every file under packages/design/tokens (DTCG tokens and resolvers, native
 * CSS, the stylesheets that list them). Each one has a key, the path @atom63/styles serves it at
 * under its `src` folder: `contracts/`, `themes/` and `motion/` as they are, a theme folder's
 * `themes/<id>/theme.resolver.json` as `themes/<id>.resolver.json`, the rest under `tokens/`.
 *
 * Every reader (the CSS build, the design scripts, the checks, the Figma plugin) reads a source
 * from packages/design/tokens by its key. Only what @atom63/styles publishes is copied into its
 * `src` folder: the stylesheets its CSS imports and the JSON files its package exports name.
 */
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')

/** Where the token sources are written, from the repository root. */
export const tokenSourcesDir = 'packages/design/tokens'
/** Where @atom63/styles serves the sources it publishes, from the repository root. */
export const stylesSrcDir = 'packages/styles/src'

const GROUPS = ['tokens', 'contracts', 'themes']

/** A file in a theme folder as its key (`themes/<id>.resolver.json`), or null. */
export const themeCopyName = relative => {
  const match = /^themes\/([^/]+)\/theme\.(resolver\.json|native\.css)$/.exec(relative)
  return match ? `themes/${match[1]}.${match[2]}` : null
}

/** A source's key, from its path under packages/design/tokens; null for one styles never serves. */
export const keyOfSource = relative => {
  if (relative.startsWith('themes/')) return themeCopyName(relative)
  return /^(contracts|motion)\//.test(relative) ? relative : `tokens/${relative}`
}

/** A key's source, as a path under packages/design/tokens. */
export const sourceOfKey = key => {
  const theme = /^themes\/([^/]+)\.(resolver\.json|native\.css)$/.exec(key)
  if (theme) return `themes/${theme[1]}/theme.${theme[2]}`
  return key.startsWith('tokens/') ? key.slice('tokens/'.length) : key
}

/** The absolute path of the source a key names. */
export const tokenSourceFile = key => path.join(root, tokenSourcesDir, sourceOfKey(key))

/** Reads the source a key names, as text. */
export const readTokenSourceText = key => readFileSync(tokenSourceFile(key), 'utf8')

/** Reads the JSON source a key names. */
export const readTokenSourceJson = key => JSON.parse(readTokenSourceText(key))

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(file)
    else yield file
  }
}

/** `[key, source]` for every token source, the source as a path from the repository root. */
export function tokenSourceKeys() {
  const dir = path.join(root, tokenSourcesDir)
  return [...walk(dir)].flatMap(file => {
    const relative = path.relative(dir, file).split(path.sep).join('/')
    const key = keyOfSource(relative)
    return key ? [[key, `${tokenSourcesDir}/${relative}`]] : []
  })
}

let exported = null
/** The `src/…` files @atom63/styles' package exports name. */
function exportedFiles() {
  if (exported) return exported
  const manifest = JSON.parse(readFileSync(path.join(root, 'packages/styles/package.json'), 'utf8'))
  exported = new Set(
    Object.values(manifest.exports)
      .flatMap(target => (typeof target === 'string' ? [target] : Object.values(target)))
      .filter(target => target.startsWith('./src/'))
      .map(target => target.slice('./src/'.length))
  )
  return exported
}

/**
 * Whether @atom63/styles publishes a source's copy: every stylesheet (its CSS imports them) and the
 * JSON files its package exports name. The rest are read from packages/design/tokens only.
 */
export const isPublishedKey = key => key.endsWith('.css') || exportedFiles().has(key)

/** DTCG keys (`tokens/…`, `contracts/…`, `themes/…`) in the build order. */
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

/** `[key, document]` for every DTCG source, in the build order, read once per process. */
export function readTokenSources() {
  if (cached) return cached
  cached = orderSourceKeys(tokenSourceKeys().map(([key]) => key)).map(key => [
    key,
    readTokenSourceJson(key),
  ])
  return cached
}
