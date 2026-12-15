/**
 * Reads the DTCG token sources of @atom63/styles into CSS rules the way
 * packages/styles/scripts/build-css-from-dtcg.mjs writes them: one rule per `.tokens.json`
 * file (`:root`), and per resolver the sets and modifier contexts in `resolutionOrder`, with
 * their selectors, at-rules and cascade layer. Each declaration keeps its DTCG metadata (type,
 * alias target, derive expression, description), which is what the adapter needs to decide
 * between a Figma alias and a computed value.
 *
 * Only what the root element can see matters here, so the build's `rederive` and `rescope`
 * rules (which redeclare values on nested scopes) are left out: on one element they resolve to
 * the same values.
 */
import { print } from '../../../packages/design/lib/expression.mjs'

import { normalizeMedia } from './css.mjs'

const ALIAS = /^\{([^{}]+)\}$/

/** `{z-layer.window.$root}` → `z-layer-window` */
export function aliasTarget(reference) {
  const segments = reference.split('.')
  if (segments[segments.length - 1] === '$root') segments.pop()
  return segments.join('-')
}

function formatColor(value) {
  const { colorSpace, components, alpha = 1 } = value
  if (colorSpace === 'srgb') {
    const [r, g, b] = components.map(channel => Math.round(channel * 255))
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  }
  if (colorSpace === 'oklch') {
    const channels = components.join(' ')
    return alpha === 1 ? `oklch(${channels})` : `oklch(${channels} / ${alpha})`
  }
  throw new Error(`unsupported colorSpace "${colorSpace}"`)
}

const GENERIC_FAMILIES = new Set([
  'serif',
  'sans-serif',
  'monospace',
  'cursive',
  'fantasy',
  'system-ui',
  'ui-serif',
  'ui-sans-serif',
  'ui-monospace',
  'ui-rounded',
  'emoji',
  'math',
  'fangsong',
])

function formatValue(type, value) {
  const alias = typeof value === 'string' ? ALIAS.exec(value) : null
  if (alias) return `var(--${aliasTarget(alias[1])})`
  switch (type) {
    case 'color':
      return formatColor(value)
    case 'dimension':
    case 'duration':
      return `${value.value}${value.unit}`
    case 'cubicBezier':
      return `cubic-bezier(${value.join(', ')})`
    case 'number':
    case 'fontWeight':
      return String(value)
    case 'fontFamily':
      return (Array.isArray(value) ? value : [value])
        .map(family => (GENERIC_FAMILIES.has(family) ? family : `'${family}'`))
        .join(', ')
    case 'shadow': {
      const layers = Array.isArray(value) ? value : [value]
      if (layers.length === 0) return 'none'
      return layers
        .map(layer => {
          const lengths = [layer.offsetX, layer.offsetY, layer.blur, layer.spread].map(length =>
            formatValue('dimension', length)
          )
          return `${layer.inset ? 'inset ' : ''}${lengths.join(' ')} ${formatValue('color', layer.color)}`
        })
        .join(', ')
    }
    default:
      return String(value)
  }
}

function formatDerive(expression, plain) {
  return expression.replace(/\{([^{}]+)\}/g, (_, reference) =>
    reference === '$value' ? plain : `var(--${aliasTarget(reference)})`
  )
}

/**
 * Walks a DTCG group, inheriting `$type`; yields one token per leaf:
 * { name (CSS name without --), path (group keys), type, value, derive (CSS text), tree (the
 * derive expression tree), description }.
 */
/** A token's derivation as CSS text: the expression tree printed (ADR 0010). */
function deriveOf(node) {
  const tree = node.$extensions ? node.$extensions['io.atom63.derive'] : undefined
  return tree === undefined ? undefined : print(tree)
}

export function* walk(group, trail = [], inheritedType) {
  const type = group.$type || inheritedType
  for (const key of Object.keys(group)) {
    if (key.charAt(0) === '$' && key !== '$root') continue
    const node = group[key]
    const path = key === '$root' ? trail : trail.concat(key)
    if (Object.prototype.hasOwnProperty.call(node, '$value')) {
      yield {
        name: path.join('-'),
        path,
        type: node.$type || type,
        value: node.$value,
        derive: deriveOf(node),
        tree: node.$extensions ? node.$extensions['io.atom63.derive'] : undefined,
        description: node.$description,
      }
    } else yield* walk(node, path, type)
  }
}

/** One declaration: its CSS text and the DTCG facts behind it. */
function declaration(token) {
  const plain = formatValue(token.type, token.value)
  const alias = typeof token.value === 'string' ? ALIAS.exec(token.value) : null
  return {
    css: token.derive === undefined ? plain : formatDerive(token.derive, plain),
    meta: {
      type: token.type,
      path: token.path,
      plain,
      alias: alias ? aliasTarget(alias[1]) : undefined,
      derive: token.derive,
      tree: token.tree,
      value: token.value,
      description: token.description,
    },
  }
}

function makeRule(source, selector, atRule, groups) {
  const decls = new Map()
  const meta = new Map()
  for (const group of groups) {
    for (const token of walk(group)) {
      const d = declaration(token)
      decls.set(token.name, d.css)
      meta.set(token.name, d.meta)
    }
  }
  let media = []
  let layer = source.startsWith('themes/') ? 'a63.themes' : 'a63.tokens'
  if (atRule) {
    if (atRule.indexOf('@media') === 0) media = [normalizeMedia(atRule.slice(6))]
    else if (atRule.indexOf('@layer') === 0) layer = atRule.slice(6).trim()
    else media = [`unsupported ${atRule}`] // never holds
  }
  return { source, selector, media, layer, decls, meta }
}

/** The CSS rules of one source file, in the order the build writes them. */
export function rulesOf(source, document) {
  if (/\.tokens\.json$/.test(source)) return [makeRule(source, ':root', undefined, [document])]
  const ext = (document.$extensions && document.$extensions['io.atom63.css']) || {}
  const modifiers = Object.keys(document.modifiers || {})
  const modifierName = modifiers[0]
  const modifier = modifierName && document.modifiers[modifierName]
  let modifierRules = []
  if (modifier) {
    if (ext.emit) modifierRules = emitRules(source, document, modifierName, modifier, ext.emit)
    else {
      const selectors = ext.selectors || {}
      modifierRules = Object.keys(modifier.contexts)
        .filter(context => modifier.contexts[context].length > 0)
        .map(context => {
          const scoped = `[${ext.attribute}='${context}']`
          const selector =
            selectors[context] || (context === modifier.default ? `:root, ${scoped}` : scoped)
          return makeRule(source, selector, undefined, modifier.contexts[context])
        })
    }
  }
  const order =
    document.resolutionOrder || (modifierName ? [{ $ref: `#/modifiers/${modifierName}` }] : [])
  const rules = []
  for (const { $ref } of order) {
    if (modifierName && $ref === `#/modifiers/${modifierName}`) {
      rules.push(...modifierRules)
      continue
    }
    const setName = /^#\/sets\/(.+)$/.exec($ref)[1]
    const set = document.sets[setName]
    const css = (set.$extensions && set.$extensions['io.atom63.css']) || {}
    if (css.rederive !== undefined) continue
    rules.push(makeRule(source, css.selector, css.atRule, set.sources))
  }
  return rules
}

/** The build's `emit` targets: each context resolved over the sets before the modifier. */
function emitRules(source, document, modifierName, modifier, emit) {
  const order = document.resolutionOrder || []
  const index = order.findIndex(({ $ref }) => $ref === `#/modifiers/${modifierName}`)
  const baseSources = []
  for (const { $ref } of order.slice(0, Math.max(index, 0))) {
    baseSources.push(...document.sets[/^#\/sets\/(.+)$/.exec($ref)[1]].sources)
  }
  const flatten = (sources, into) => {
    for (const source of sources) for (const token of walk(source)) into.set(token.name, token)
    return into
  }
  const base = flatten(baseSources, new Map())
  const contexts = Object.keys(modifier.contexts)
  const resolved = new Map(contexts.map(c => [c, flatten(modifier.contexts[c], new Map(base))]))
  const same = (a, b) =>
    b !== undefined &&
    JSON.stringify([a.type, a.value, a.derive]) === JSON.stringify([b.type, b.value, b.derive])
  return emit.map(({ context, selector, atRule, values }) => {
    const tokens = resolved.get(context)
    let declared = [...tokens.values()]
    if (values === 'changes') {
      const i = contexts.indexOf(context)
      const previous = i === 0 ? base : resolved.get(contexts[i - 1])
      declared = declared.filter(token => !same(token, previous.get(token.name)))
    }
    const rule = makeRule(source, selector, atRule, [])
    for (const token of declared) {
      const d = declaration(token)
      rule.decls.set(token.name, d.css)
      rule.meta.set(token.name, d.meta)
    }
    return rule
  })
}

/** The build's cascade layer order (build-css-from-dtcg.mjs LAYER_ORDER); unlayered beats all. */
export const LAYER_ORDER = ['theme', 'base', 'components', 'utilities', 'a63.tokens', 'a63.themes']
