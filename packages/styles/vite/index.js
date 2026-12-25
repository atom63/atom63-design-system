import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import path from 'node:path'

import { blocksIn, pruneCss } from './prune.js'

const THEMES = ['modern', 'aqua', 'retro', 'terminal']

/**
 * Ship only the Atom63 CSS an app uses. In a client build, it removes the recipes of components no
 * chunk names, and the themes left out of `themes`. The dev server is untouched.
 *
 * @param {import('./index.js').Atom63StylesOptions} [options]
 * @returns {import('vite').Plugin}
 */
export default function atom63Styles({ themes, keep = [] } = {}) {
  const unknown = themes?.filter(theme => !THEMES.includes(theme)) ?? []
  if (unknown.length > 0 || themes?.length === 0) {
    throw new Error(
      `atom63Styles: \`themes\` takes one or more of ${THEMES.join(', ')}; got ${unknown.join(', ') || 'none'}.`
    )
  }
  const kept = keep.map(name => (name.startsWith('a63-') ? name : `a63-${name}`))
  /** Blocks named in HTML entries, which are read once and stay when a watch build reruns. */
  const inHtml = new Map()
  let blocks = new Set()

  return {
    name: 'atom63:styles',
    apply: 'build',
    enforce: 'post',
    applyToEnvironment: environment => environment.config.consumer === 'client',

    transformIndexHtml: {
      order: 'pre',
      handler(html, { path: file }) {
        const shown = html.match(/\bdata-a63-theme=["']?(\w+)/)?.[1]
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
      return JSON.stringify([themes ?? null, [...blocks].sort()])
    },

    generateBundle: {
      order: 'post',
      handler(output, bundle) {
        const renamed = new Map()
        for (const asset of Object.values(bundle)) {
          if (asset.type !== 'asset' || !asset.fileName.endsWith('.css')) continue
          const before = textOf(asset.source)
          if (!before.includes('a63-')) continue
          const source = pruneCss(before, { blocks, themes })
          if (source === before) continue

          const fileName = rehash(asset, source, output.assetFileNames)
          if (fileName === asset.fileName) {
            asset.source = source
            continue
          }
          renamed.set(asset.fileName, fileName)
          delete bundle[asset.fileName]
          this.emitFile({ type: 'asset', fileName, source })
        }
        if (renamed.size > 0) updateReferences(bundle, renamed)
      },
    },
  }
}

const textOf = source =>
  typeof source === 'string' ? source : Buffer.from(source).toString('utf8')

/** The asset's name with the hash of its new content, as long as the old one so source maps hold. */
function rehash(asset, source, assetFileNames) {
  const pattern = typeof assetFileNames === 'function' ? assetFileNames(asset) : assetFileNames
  const base = path.posix.basename(asset.fileName)
  const [before, length, after] = splitAtHash(path.posix.basename(pattern))
  if (length === undefined) return asset.fileName
  const match = base.match(new RegExp(`^(${before})[\\w-]{${length}}(${after})$`))
  if (!match) return asset.fileName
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
