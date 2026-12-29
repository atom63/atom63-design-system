import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import path from 'node:path'

import { blocksIn, pruneCss, themesIn } from './prune.js'
import { speedUpCss } from './speed.js'

const THEMES = ['modern', 'aqua', 'macos', 'retro', 'terminal', 'windows']

/** Raise it when this plugin writes other CSS from the same input, so chunks get new names too. */
const OUTPUT_VERSION = 2

/**
 * Ship only the Atom63 CSS an app uses. In a client build, it removes the recipes of components no
 * chunk names, and the themes left out of `themes`, and writes the rest so a browser matches it
 * faster. The dev server is untouched.
 *
 * @param {import('./index.js').Atom63StylesOptions} [options]
 * @returns {import('vite').Plugin}
 */
export default function atom63Styles({ themes, keep = [], clientOnly = false } = {}) {
  if (themes?.length === 0) {
    throw new Error('atom63Styles: `themes` needs a theme; leave it out to keep them all.')
  }
  const kept = keep.map(name => (name.startsWith('a63-') ? name : `a63-${name}`))
  /** Blocks named in HTML entries, which are read once and stay when a watch build reruns. */
  const inHtml = new Map()
  let blocks = new Set()

  return {
    name: 'atom63:styles',
    apply: 'build',
    enforce: 'post',
    applyToEnvironment: environment =>
      environment.config.consumer === 'client' || (clientOnly && refuseServerBuild),

    transformIndexHtml: {
      order: 'pre',
      handler(html, { path: file }) {
        const shown = html.match(/<html\b[^>]*\bdata-a63-theme=["']?([\w-]+)/i)?.[1]
        if (themes && shown && !themes.includes(shown)) {
          throw new Error(
            `atom63Styles: ${file} sets data-a63-theme="${shown}", which \`themes\` leaves out of the build. Add it to \`themes\`.`
          )
        }
        inHtml.set(file, blocksIn(html))
      },
    },

    renderStart() {
      blocks = new Set([...kept, ...[...inHtml.values()].flat()])
    },

    renderChunk(code) {
      for (const block of blocksIn(code)) blocks.add(block)
      return null
    },

    // A chunk names the stylesheets it loads. Pruning renames them, so what decides the pruning has
    // to change the chunk's own hash too, or a cached chunk asks for a stylesheet that is gone.
    augmentChunkHash() {
      return JSON.stringify([OUTPUT_VERSION, themes ?? null, [...blocks].sort()])
    },

    generateBundle: {
      order: 'post',
      handler(output, bundle) {
        const sheets = Object.values(bundle)
          .filter(file => file.type === 'asset' && file.fileName.endsWith('.css'))
          .map(asset => ({ asset, before: textOf(asset.source) }))
        const defined = new Set(sheets.flatMap(({ before }) => themesIn(before)))
        const own = [...defined].filter(name => !THEMES.includes(name) && !themes?.includes(name))
        if (themes && own.length > 0) {
          this.error(
            `The CSS has a theme \`themes\` does not list: ${own.join(', ')}. Add it to \`themes\`.`
          )
        }
        const missing = themes?.filter(name => !defined.has(name)) ?? []
        if (defined.size > 0 && missing.length > 0) {
          this.error(`No stylesheet has the theme ${missing.join(', ')}, which \`themes\` lists.`)
        }

        const renamed = new Map()
        for (const { asset, before } of sheets) {
          if (!before.includes('a63-')) continue
          const source = speedUpCss(pruneCss(before, { blocks, themes }))
          if (source === before) continue

          const fileName = rehash(asset, source, output.assetFileNames)
          if (!fileName) {
            this.warn(
              `${asset.fileName} keeps all its CSS: its hash is not in the file's own name.`
            )
          } else if (fileName === asset.fileName) {
            asset.source = source
          } else {
            // The whole stylesheet stays under its first name: a server build works that name out by
            // itself (`import href from './app.css?url'`), and must not link a file that is gone. This
            // build cannot see whether there is one, so only the app can say (`clientOnly`).
            renamed.set(asset.fileName, fileName)
            if (clientOnly) delete bundle[asset.fileName]
            this.emitFile({ type: 'asset', fileName, source })
          }
        }
        if (renamed.size > 0) updateReferences(bundle, renamed)
      },
    },
  }
}

/** Stands in for the plugin in a server build of an app that said it has none. */
const refuseServerBuild = {
  name: 'atom63:styles:client-only',
  buildStart() {
    this.error(
      'atom63Styles: `clientOnly` leaves out the whole stylesheet, which this server build may link. Remove `clientOnly`.'
    )
  },
}

const textOf = source =>
  typeof source === 'string' ? source : Buffer.from(source).toString('utf8')

/**
 * The asset's name with the hash of its new content, as long as the old one so source maps hold. A
 * name with no hash stays; `undefined` when there is one this cannot replace.
 */
function rehash(asset, source, assetFileNames) {
  const pattern = typeof assetFileNames === 'function' ? assetFileNames(asset) : assetFileNames
  const base = path.posix.basename(asset.fileName)
  const [before, length, after] = splitAtHash(path.posix.basename(pattern))
  if (length === undefined) return pattern.includes('[hash') ? undefined : asset.fileName
  const match = base.match(new RegExp(`^(${before})[\\w-]{${length}}(${after})$`))
  if (!match) return undefined
  const hash = createHash('sha256').update(source).digest('base64url').slice(0, Number(length))
  return path.posix.join(path.posix.dirname(asset.fileName), `${match[1]}${hash}${match[2]}`)
}

/** Split `[name]-[hash:8][extname]` into the patterns around the hash, and the hash's length. */
function splitAtHash(pattern) {
  const hash = pattern.match(/\[hash(?::(\d+))?\]/)
  if (!hash) return []
  const toPattern = text =>
    text
      .split(/(\[\w+\])/)
      .map(part => (/^\[\w+\]$/.test(part) ? '.*' : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
      .join('')
  return [
    toPattern(pattern.slice(0, hash.index)),
    hash[1] ?? '8',
    toPattern(pattern.slice(hash.index + hash[0].length)),
  ]
}

/** Point chunks, HTML, manifests and Vite's own metadata at the new names. */
function updateReferences(bundle, renamed) {
  const names = [...renamed].map(([from, to]) => [
    path.posix.basename(from),
    path.posix.basename(to),
  ])
  const update = text => names.reduce((result, [from, to]) => result.replaceAll(from, to), text)

  for (const file of Object.values(bundle)) {
    if (file.type === 'chunk') {
      const code = update(file.code)
      if (code !== file.code) file.code = code
      const imported = file.viteMetadata?.importedCss
      for (const [from, to] of renamed) if (imported?.delete(from)) imported.add(to)
    } else if (/\.(?:html|json|m?js)$/.test(file.fileName)) {
      const before = textOf(file.source)
      const source = update(before)
      if (source !== before) file.source = source
    }
  }
}
