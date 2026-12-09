/**
 * Reads the CSS @atom63/styles ships (src/index.css and everything it imports) into rules for
 * the evaluator in ../src/css.mjs: selector, media conditions, cascade layer and custom-property
 * declarations, in source order. This is the truth the spec is tested against.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { normalizeMedia, splitTop } from '../src/css.mjs'

export const stylesRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../packages/styles'
)

/** Splits a block body into top-level items: { prelude, body } blocks and `;` statements. */
function items(text) {
  const out = []
  let depth = 0
  let quote = ''
  let start = 0
  let open = -1
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quote) {
      if (c === '\\') i++
      else if (c === quote) quote = ''
      continue
    }
    if (c === '"' || c === "'") quote = c
    else if (c === '(') depth++
    else if (c === ')') depth--
    else if (c === '{') {
      if (depth === 0) open = i
      depth++
    } else if (c === '}') {
      depth--
      if (depth === 0) {
        out.push({ prelude: text.slice(start, open).trim(), body: text.slice(open + 1, i) })
        start = i + 1
      }
    } else if (c === ';' && depth === 0) {
      out.push({ statement: text.slice(start, i).trim() })
      start = i + 1
    }
  }
  const rest = text.slice(start).trim()
  if (rest) out.push({ statement: rest })
  return out
}

/**
 * The default entry, plus the Tailwind palette the opt-in `@atom63/styles/tailwind/open` entry
 * loads: its tokens are DTCG sources too.
 */
const ENTRIES = ['src/index.css', 'src/tokens/foundation/palette.css']

/** @returns {{ rules: object[], layerOrder: string[], declared: Set<string> }} */
export function readGeneratedCss(entries = ENTRIES.map(entry => path.join(stylesRoot, entry))) {
  const rules = []
  const layerOrder = []
  const declared = new Set()
  const seenFiles = new Set()
  const addLayer = name => {
    if (!layerOrder.includes(name)) layerOrder.push(name)
  }
  const walkBlock = (text, file, ctx) => {
    for (const item of items(text)) {
      if (item.statement !== undefined) {
        const s = item.statement
        if (s.startsWith('@import')) {
          const m = /^@import\s+(?:url\()?['"]([^'"]+)['"]\)?\s*(.*)$/.exec(s)
          if (!m || !/^\.\.?\//.test(m[1])) continue
          const layer = /layer\(([^)]+)\)/.exec(m[2])
          const nested = layer ? join(ctx.layer, layer[1].trim()) : ctx.layer
          if (layer) addLayer(nested)
          walkFile(path.resolve(path.dirname(file), m[1]), { ...ctx, layer: nested })
        } else if (s.startsWith('@layer')) {
          for (const name of s.slice(6).split(',')) addLayer(join(ctx.layer, name.trim()))
        }
        continue
      }
      const { prelude, body } = item
      if (prelude.startsWith('@layer')) {
        const name = join(ctx.layer, prelude.slice(6).trim())
        addLayer(name)
        walkBlock(body, file, { ...ctx, layer: name })
      } else if (prelude.startsWith('@media')) {
        walkBlock(body, file, { ...ctx, media: [...ctx.media, normalizeMedia(prelude.slice(6))] })
      } else if (prelude.startsWith('@supports')) {
        walkBlock(body, file, ctx) // the sources only test for features every target has
      } else if (prelude.startsWith('@')) {
        continue // @keyframes, @font-face, @property, @container…
      } else {
        const decls = new Map()
        for (const part of splitTop(body, ';')) {
          const m = /^--([\w-]+)\s*:([\s\S]*)$/.exec(part)
          if (!m) continue
          decls.set(m[1], m[2].trim())
          declared.add(m[1])
        }
        if (decls.size)
          rules.push({ selector: prelude, media: ctx.media, layer: ctx.layer, decls, file })
      }
    }
  }
  const walkFile = (file, ctx) => {
    if (seenFiles.has(file)) return
    seenFiles.add(file)
    const text = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    walkBlock(text, file, ctx)
  }
  for (const entry of [entries].flat()) walkFile(entry, { layer: '', media: [] })
  return { rules, layerOrder, declared, files: seenFiles }
}

const join = (parent, name) => (parent ? `${parent}.${name}` : name)
