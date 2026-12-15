/**
 * The layer tables: for every token a component's golden cells list as unevaluable (a shadow list,
 * a stacked gradient, a transform, a native-only value), its expression tree in each look, and the
 * values of the other tokens those trees read. A native renderer evaluates the trees itself, so it
 * needs nothing but the published package: `pnpm generate:design` writes
 * `generated/<name>.layers.json` beside `<name>.cells.json`. (atom63-rust computed these itself from a
 * sibling checkout until the package carried them.)
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { parse } from '../lib/expression.mjs'
import { format, Unevaluable } from '../lib/evaluate.mjs'
import { lookWinners, tokenResolver } from './derivation-values.mjs'

const designDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const stylesSrc = path.resolve(designDir, '../styles/src')

export const layersOutput = name => `packages/design/generated/${name}.layers.json`

let winnersByLook = null
const winners = look => {
  winnersByLook ??= new Map(lookWinners().map(entry => [entry.id, entry.winners]))
  return winnersByLook.get(look)
}

// ── Native stylesheets ──────────────────────────────────────────────────────────────────────────
const sheets = new Map()
/** The declarations of the selectors `matches` accepts in a stylesheet: top-level blocks only. */
function declarations(file, matches) {
  if (!sheets.has(file))
    sheets.set(
      file,
      readFileSync(path.join(stylesSrc, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    )
  const css = sheets.get(file)
  const out = new Map()
  for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!matches(selector.trim())) continue
    let depth = 0
    let start = 0
    const parts = []
    for (let i = 0; i < body.length; i++) {
      if (body[i] === '(') depth++
      else if (body[i] === ')') depth--
      else if (body[i] === ';' && depth === 0) {
        parts.push(body.slice(start, i))
        start = i + 1
      }
    }
    parts.push(body.slice(start))
    for (const part of parts) {
      const at = part.indexOf(':')
      if (at > 0) out.set(part.slice(0, at).trim(), part.slice(at + 1).trim())
    }
  }
  return out
}

/** A native value as a tree; the two transforms the system writes take the grammar's function shape. */
function parseNative(text) {
  const transform = /^(translateX|translateY|scale)\(\s*(-?[\d.]+)(px)?\s*\)$/.exec(text)
  if (transform) {
    const [, fn, n, unit] = transform
    return { fn, args: [unit ? { dim: [Number(n), unit] } : Number(n)] }
  }
  return parse(text)
}

/**
 * The native stylesheets that set custom properties for a look, in cascade order: every axis token
 * sheet's, every contract's, then the look's theme. A block applies when its selector is `:root` or
 * names the look's theme, and names no other mode. Design language is web in every look.
 */
const nativeFiles = theme => [
  ...readdirSync(path.join(stylesSrc, 'tokens'))
    .filter(file => file.endsWith('.native.css'))
    .sort()
    .map(file => `tokens/${file}`),
  ...readdirSync(path.join(stylesSrc, 'contracts'))
    .filter(file => file.endsWith('.native.css'))
    .sort()
    .map(file => `contracts/${file}`),
  ...(theme !== 'default' && existsSync(path.join(stylesSrc, `themes/${theme}.native.css`))
    ? [`themes/${theme}.native.css`]
    : []),
]
function selectorApplies(selector, theme, mode) {
  if (selector.includes(mode === 'dark' ? 'light' : 'dark')) return false
  if (selector.startsWith(':root')) return true
  return selector.includes(`[data-a63-theme='${theme}']`)
}
function nativeTree(name, look) {
  const [theme, , mode] = look.split('/')
  let text
  for (const file of nativeFiles(theme)) {
    const value = declarations(file, selector => selectorApplies(selector, theme, mode)).get(name)
    if (value !== undefined) text = value
  }
  return text === undefined ? null : parseNative(text)
}

// ── DTCG sources ────────────────────────────────────────────────────────────────────────────────
/** A DTCG shadow value (one object or a list) as a tree; an empty list is `none`. */
function shadowTree(value) {
  const list = [].concat(value)
  if (list.length === 0) return { keyword: 'none' }
  const dim = d => (d && typeof d === 'object' ? { dim: [d.value, d.unit] } : (d ?? 0))
  const layers = list.map(s => ({
    shadow: {
      ...(s.inset ? { inset: true } : {}),
      x: dim(s.offsetX),
      y: dim(s.offsetY),
      blur: dim(s.blur),
      spread: dim(s.spread),
      color: {
        rgb: s.color.components.map(c => ({ dim: [c * 100, '%'] })),
        alpha: s.color.alpha ?? 1,
      },
    },
  }))
  return layers.length === 1 ? layers[0] : { list: layers }
}

/** The tree that holds `name` in a look: its own tree, an alias's tree, or its shadow value. */
function dtcgTree(name, lookWinnersMap, stack = []) {
  const meta = lookWinnersMap.get(name)?.meta
  if (!meta) return undefined
  if (meta.tree !== undefined) return meta.tree
  if (meta.alias && !stack.includes(meta.alias))
    return dtcgTree(meta.alias, lookWinnersMap, [...stack, name])
  if (meta.type === 'shadow') return shadowTree(meta.value)
  return undefined
}

const refsOf = tree => {
  const out = []
  const walk = node => {
    if (Array.isArray(node)) node.forEach(walk)
    else if (node && typeof node === 'object') {
      if (typeof node.ref === 'string') out.push(`--${node.ref.replaceAll('.', '-')}`)
      if (typeof node.var === 'string') out.push(node.var)
      Object.values(node).forEach(walk)
    }
  }
  walk(tree)
  return out
}

/**
 * The layer table of a component, from its cells table and recipe: `tokens` (name →
 * `{ source: 'dtcg' | 'native-css', trees }`, one tree per look, null where the look sets none)
 * and `values` (name → one formatted value per look) for the tokens those trees read.
 */
export function layerTable(component, cells) {
  const wanted = Object.keys(cells.unevaluable)
    .filter(key => key.startsWith('token '))
    .map(key => key.slice('token '.length))
  // The tokens the recipe reads that the cells table does not carry.
  const recipe = JSON.parse(
    readFileSync(path.join(designDir, 'components', component, 'recipe.json'), 'utf8')
  )
  const read0 = new Set()
  const walk = tree => {
    if (!tree || typeof tree !== 'object') return
    if (typeof tree.ref === 'string' && !tree.ref.startsWith(`${component}.`))
      read0.add(`--${tree.ref.replaceAll('.', '-')}`)
    if (typeof tree.var === 'string') read0.add(tree.var)
    Object.values(tree).forEach(walk)
  }
  for (const rule of recipe.rules) {
    walk(rule.slots ?? {})
    walk(rule.properties ?? {})
  }
  const isToggle = name => /^--a63-if-(light|dark)$/.test(name)
  const missing = [...read0].filter(
    name =>
      isToggle(name) ||
      (!(name in cells.tokens) && cells.unevaluable[`token ${name}`] === undefined)
  )
  const layers = { tokens: {}, values: {} }
  const queue = [...wanted, ...missing]
  const seen = new Set(queue)
  const read = ref => {
    if (ref in cells.tokens || seen.has(ref)) return
    seen.add(ref)
    queue.push(ref)
  }
  while (queue.length > 0) {
    const name = queue.shift()
    const bare = name.replace(/^--/, '')
    const reason = cells.unevaluable[`token ${name}`]
    // The mode space toggles: `initial` in their own mode (a var() of them takes its fallback),
    // empty in the other (it adds nothing).
    const toggle = /^--a63-if-(light|dark)$/.exec(name)
    if (toggle) {
      layers.tokens[name] = {
        source: 'native-css',
        trees: cells.looks.map(look => (look.split('/')[2] === toggle[1] ? null : { keyword: '' })),
      }
      continue
    }
    if (reason === undefined) {
      // A token the trees read that the cells table does not carry: its value where it has one,
      // otherwise (a layered value itself) its tree too.
      const values = cells.looks.map(look => {
        try {
          const value = tokenResolver(winners(look))(bare)
          return value === undefined ? null : format(value)
        } catch (error) {
          if (error instanceof Unevaluable) return undefined
          throw error
        }
      })
      // No DTCG value in a look where a native stylesheet sets it (aqua's surface gloss): a tree.
      const nativeOnly = values.some(
        (value, i) => value === null && nativeTree(name, cells.looks[i]) !== null
      )
      if (!values.includes(undefined) && !nativeOnly) {
        layers.values[name] = values
        continue
      }
    }
    const native = /set only in native CSS/.test(reason ?? '')
    // A theme's DTCG tree wins over the native stylesheets' default, as the theme's CSS does; a
    // token a native tree reads through var() has no row in the cells table, so native CSS holds it.
    let fromNative = native
    const trees = cells.looks.map(look => {
      let tree = dtcgTree(bare, winners(look))
      if (tree === undefined && (native || reason === undefined)) {
        tree = nativeTree(name, look) ?? undefined
        if (tree !== undefined) fromNative = true
      }
      refsOf(tree ?? {}).forEach(read)
      return tree ?? null
    })
    layers.tokens[name] = { source: fromNative ? 'native-css' : 'dtcg', trees }
  }
  return { looks: cells.looks, ...layers }
}

/** The table as the committed file. */
export const renderLayerTable = (name, table) =>
  `${JSON.stringify(
    {
      $comment: `GENERATED by \`pnpm generate:design\` from generated/${name}.cells.json and the token sources (scripts/layer-values.mjs): the expression tree of every token the cells list as unevaluable, per look (null where the look does not set it), and the values of other tokens those trees read. \`native-css\` marks a token the design source holds only in a native stylesheet. Never edit by hand; \`pnpm check:generated\` fails when it differs.`,
      ...table,
    },
    null,
    1
  )}\n`
