/**
 * The adapter: turns the @atom63/styles DTCG sources into a `Spec` (collections, modes,
 * variables, effect and text styles) for the sync engine. Pure data: no Figma API, runs in
 * Node and in the plugin sandbox. The collection and mode map is the table in ../README.md.
 *
 * @typedef {{ r: number, g: number, b: number, a: number }} Rgba  0–1
 * @typedef {{ color: Rgba } | { number: number } | { string: string }
 *   | { easing: number[] } | { alias: string, opacity?: number }} Value
 *   `alias` is the CSS name (no --) of another spec variable.
 * @typedef {'COLOR' | 'FLOAT' | 'STRING' | 'TIMING' | 'EASING'} VariableType
 * @typedef {{ name: string, css: string, type: VariableType, values: Record<string, Value>,
 *   scopes: string[], description?: string }} VariableSpec
 * @typedef {{ name: string, modes: string[], variables: VariableSpec[],
 *   hiddenFromPublishing: boolean }} CollectionSpec
 * @typedef {{ x: number, y: number, blur: number, spread: number, color: Rgba, inset: boolean }} Shadow
 * @typedef {{ name: string, css: string, family: string, style: string, fontSize: number,
 *   lineHeight: number, letterSpacing?: number,
 *   bind: { fontFamily: string, fontSize: string, lineHeight: string } }} TextStyleSpec
 *   `style` is the Figma font style (Regular, SemiBold…); letterSpacing is in percent.
 * @typedef {{ collections: CollectionSpec[],
 *   effectStyles: { name: string, css: string, shadows: Shadow[] }[],
 *   textStyles: TextStyleSpec[] }} Spec
 */
import {
  createCascade,
  evalAs,
  resolverFor,
  rootState,
  sameValue,
  toRgba,
  Unevaluable,
  figmaFamily,
} from './css.mjs'
import { rulesOf, walk } from './dtcg.mjs'
import { sources } from './sources.mjs'

/** The build's cascade layer order (build-css-from-dtcg.mjs LAYER_ORDER); unlayered beats all. */
export const LAYER_ORDER = ['theme', 'base', 'components', 'utilities', 'a63.tokens', 'a63.themes']

/** Figma path → CSS custom property without `--`. */
export const cssName = name => name.split('/').join('-')

const FIGMA_TYPE = {
  color: 'COLOR',
  dimension: 'FLOAT',
  number: 'FLOAT',
  fontWeight: 'FLOAT',
  fontFamily: 'STRING',
  duration: 'TIMING',
  cubicBezier: 'EASING',
}

const brands = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6']

/**
 * The collections: their modes (name → the root-element state that mode is in CSS), which
 * sources feed them, and whether they are published. The first mode is the default.
 */
export const COLLECTIONS = [
  {
    name: 'primitives',
    hidden: true,
    modes: [['Value', {}]],
    from: [
      ['tokens/foundation/primitives.tokens.json', name => !/^z-layer/.test(name)],
      ['tokens/foundation/palette.tokens.json'],
      ['tokens/surface.resolver.json', name => /^surface-(light|dark)-\d+$/.test(name)],
    ],
  },
  {
    name: 'brand',
    hidden: false,
    modes: brands.map(b => [b, { attrs: { 'data-a63-brand': b } }]),
    from: [['tokens/brand-ramp.resolver.json'], ['tokens/brand-action.resolver.json']],
  },
  {
    name: 'semantics',
    hidden: false,
    modes: [
      ['Light', {}],
      ['Dark', { classes: ['dark'], attrs: { 'data-a63-mode': 'dark' } }],
    ],
    from: [['tokens/semantics.resolver.json', (name, type) => type === 'color']],
  },
  {
    name: 'density',
    hidden: false,
    modes: [
      ['comfortable', { attrs: { 'data-a63-density': 'comfortable' } }],
      ['compact', { attrs: { 'data-a63-density': 'compact' } }],
    ],
    from: [['tokens/space.tokens.json']],
  },
  {
    name: 'radius',
    hidden: false,
    modes: ['default', 'none', 'subtle', 'round'].map(r => [
      r,
      { attrs: { 'data-a63-radius': r } },
    ]),
    from: [['tokens/foundation/radius.tokens.json'], ['tokens/radius.resolver.json']],
  },
  {
    name: 'typography',
    hidden: false,
    modes: [
      ['xs', {}],
      ['sm', { media: ['(min-width: 40rem)'] }],
      ['md', { media: ['(min-width: 40rem)', '(min-width: 48rem)'] }],
    ],
    from: [
      ['tokens/foundation/typography.resolver.json', name => name !== 'typography-scale'],
      ['tokens/type-roles.resolver.json'],
      ['tokens/foundation/fonts.tokens.json'],
      ['tokens/font.resolver.json'],
    ],
  },
  {
    name: 'motion',
    hidden: false,
    modes: [['Value', {}]],
    from: [['tokens/foundation/motion.tokens.json'], ['tokens/motion.resolver.json']],
  },
]

/** Values that hold for every collection's default mode, named in descriptions. */
const DEFAULTS = 'brand b1, surface n1, surface tint 0%, the default theme, font and type scale'

/** Scopes by where a variable lives and what its name says it is. */
export function scopesFor(collection, name, type) {
  if (type === 'TIMING' || type === 'EASING') return []
  const leaf = name.split('/').slice(1).join('-')
  if (collection === 'primitives') return []
  if (type === 'COLOR') {
    if (collection === 'brand' && /^brand\/\d+$/.test(name.slice(4))) return []
    if (/shadow-color$/.test(leaf)) return ['EFFECT_COLOR']
    if (/^text-|foreground$/.test(leaf)) return ['TEXT_FILL', 'SHAPE_FILL', 'STROKE_COLOR']
    if (/^border-|ring$|-border$/.test(leaf)) return ['STROKE_COLOR']
    if (/^surface-|background$|scrim$|veil|stage$|-subtle$/.test(leaf))
      return ['FRAME_FILL', 'SHAPE_FILL']
    return ['FRAME_FILL', 'SHAPE_FILL', 'TEXT_FILL', 'STROKE_COLOR']
  }
  if (type === 'STRING') return ['FONT_FAMILY']
  if (/font-size$/.test(name)) return ['FONT_SIZE']
  if (/line-height$/.test(name)) return ['LINE_HEIGHT']
  if (/font-weight/.test(name)) return ['FONT_WEIGHT']
  if (/letter-spacing$/.test(name)) return ['LETTER_SPACING']
  if (collection === 'density') return ['GAP']
  if (collection === 'radius') return /multiplier$/.test(name) ? [] : ['CORNER_RADIUS']
  return []
}

const WEIGHT_STYLE = {
  100: 'Thin',
  200: 'ExtraLight',
  300: 'Light',
  400: 'Regular',
  500: 'Medium',
  600: 'SemiBold',
  700: 'Bold',
  800: 'ExtraBold',
  900: 'Black',
}

const round = (v, digits = 6) => Number(v.toFixed(digits))

function toSpecValue(type, value) {
  if (value.kind === 'color') {
    const c = toRgba(value)
    return { color: { r: round(c.r), g: round(c.g), b: round(c.b), a: round(c.a) } }
  }
  if (value.kind === 'string') return { string: value.v }
  if (value.kind === 'easing') return { easing: value.v.map(v => round(v)) }
  return { number: round(value.v) }
}

/** All rules of all sources, in build order. */
export function sourceRules() {
  return sources.flatMap(([source, document]) => rulesOf(source, document))
}

/**
 * Builds the spec, and the list of tokens it leaves out with the reason for each.
 * @returns {{ spec: Spec, skipped: { name: string, collection: string, reason: string }[] }}
 */
export function buildSpecReport() {
  const rules = sourceRules()
  const cascade = createCascade(rules, LAYER_ORDER)
  const bySource = new Map(sources)
  const skipped = []

  // 1. Membership: which tokens each collection holds, with their DTCG facts.
  const members = COLLECTIONS.map(collection => {
    const list = new Map()
    for (const [source, keep] of collection.from) {
      for (const rule of rulesOf(source, bySource.get(source))) {
        for (const [name, meta] of rule.meta) {
          if (list.has(name) || (keep && !keep(name, meta.type))) continue
          if (!FIGMA_TYPE[meta.type]) {
            skipped.push({
              name,
              collection: collection.name,
              reason: `$type ${meta.type} has no Figma variable type`,
            })
            list.set(name, null)
            continue
          }
          list.set(name, meta)
        }
      }
    }
    return [...list].filter(([, meta]) => meta)
  })
  const typeOf = new Map()
  members.forEach(list => list.forEach(([name, meta]) => typeOf.set(name, FIGMA_TYPE[meta.type])))

  // 2. Values per mode: an alias where the CSS reads another spec variable (or a derive
  //    that comes to the same value at the defaults), the computed value otherwise.
  const pending = COLLECTIONS.map((collection, index) => {
    const states = collection.modes.map(([mode, state]) => [
      mode,
      resolverFor(cascade(rootState(state))),
    ])
    const variables = []
    for (const [css, meta] of members[index]) {
      const type = FIGMA_TYPE[meta.type]
      const values = {}
      const notes = new Set()
      let failure = null
      for (const [mode, R] of states) {
        try {
          values[mode] = valueOf(css, type, R, typeOf, notes)
        } catch (error) {
          if (!(error instanceof Unevaluable)) throw error
          failure = `${mode}: ${error.message}`
          break
        }
      }
      if (failure) {
        skipped.push({ name: css, collection: collection.name, reason: failure })
        continue
      }
      const name = meta.path.join('/')
      const description = [meta.description, ...notes].filter(Boolean).join('\n\n')
      variables.push({
        name,
        css,
        type,
        values,
        scopes: scopesFor(collection.name, name, type),
        ...(description ? { description } : {}),
      })
    }
    return { collection, variables }
  })

  // 3. Aliases to variables that were skipped fall back to their computed values.
  const inSpec = new Set(pending.flatMap(p => p.variables.map(v => v.css)))
  const collections = pending.map(({ collection, variables }) => {
    const states = new Map(
      collection.modes.map(([mode, state]) => [mode, resolverFor(cascade(rootState(state)))])
    )
    for (const variable of variables) {
      for (const mode of Object.keys(variable.values)) {
        const value = variable.values[mode]
        if ('alias' in value && !inSpec.has(value.alias)) {
          variable.values[mode] = toSpecValue(
            variable.type,
            evalAs(variable.type, states.get(mode).text(variable.css))
          )
        }
      }
    }
    return {
      name: collection.name,
      modes: collection.modes.map(([mode]) => mode),
      variables,
      hiddenFromPublishing: collection.hidden,
    }
  })

  return {
    spec: {
      collections,
      effectStyles: effectStyles(bySource),
      textStyles: textStyles(collections, resolverFor(cascade(rootState()))),
    },
    skipped,
  }
}

/** The spec value of one variable in one mode (see buildSpecReport step 2). */
function valueOf(css, type, R, typeOf, notes) {
  const winner = R.winner(css)
  if (!winner) throw new Unevaluable('not declared in this mode')
  const meta = winner.meta
  const aliasable = meta && meta.alias && typeOf.get(meta.alias) === type
  if (meta && meta.derive === undefined && aliasable) return { alias: meta.alias }
  let value
  try {
    value = evalAs(type, R.text(css))
  } catch (error) {
    if (!(error instanceof Unevaluable) || !error.viewport || !meta || meta.derive === undefined)
      throw error
    // CSS computes it from something Figma has no value for (a viewport width): write the
    // token's plain $value and say so.
    value = evalAs(type, substituteOwn(meta.plain, R))
    notes.add(`CSS computes ${meta.derive}; Figma holds its $value.`)
    return aliasable ? { alias: meta.alias } : toSpecValue(type, value)
  }
  if (meta && meta.derive !== undefined) {
    if (aliasable) {
      try {
        if (sameValue(value, evalAs(type, R.text(meta.alias)))) return { alias: meta.alias }
      } catch (error) {
        if (!(error instanceof Unevaluable)) throw error
      }
    }
    notes.add(`CSS computes ${meta.derive}; Figma holds the value at the defaults (${DEFAULTS}).`)
  }
  return toSpecValue(type, value)
}

/** Substitutes `var()` in a declaration's plain value against the same state. */
function substituteOwn(plain, R) {
  return plain.replace(/var\(--([\w-]+)\)/g, (_, name) => R.text(name))
}

function effectStyles(bySource) {
  const styles = []
  const document = bySource.get('tokens/foundation/effects.resolver.json')
  for (const set of Object.values(document.sets)) {
    for (const source of set.sources) {
      for (const token of walk(source)) {
        if (token.type !== 'shadow' || !Array.isArray(token.value)) continue
        styles.push({
          name: token.path.join('/'),
          css: token.name,
          shadows: token.value.map(layer => {
            const color = toRgba(evalAs('COLOR', colorCss(layer.color)))
            return {
              x: px(layer.offsetX),
              y: px(layer.offsetY),
              blur: px(layer.blur),
              spread: px(layer.spread),
              color: { r: round(color.r), g: round(color.g), b: round(color.b), a: round(color.a) },
              inset: Boolean(layer.inset),
            }
          }),
        })
      }
    }
  }
  return styles
}

const px = d => (d.unit === 'rem' ? d.value * 16 : d.value)

function colorCss({ colorSpace, components, alpha = 1 }) {
  if (colorSpace === 'srgb')
    return `rgba(${components.map(c => Math.round(c * 255)).join(', ')}, ${alpha})`
  return `oklch(${components.join(' ')} / ${alpha})`
}

/**
 * Resolves a spec variable the way Figma does: follow aliases across collections; each
 * collection is read in the mode `modeOf(collection)` names, or in its first mode when it has
 * no such mode. Returns { value, opacity } with the final non-alias value.
 */
export function resolveSpecValue(collections, css, modeOf = () => undefined) {
  const index = new Map()
  for (const collection of collections)
    for (const v of collection.variables) index.set(v.css, [collection, v])
  let opacity = 1
  const seen = new Set()
  for (let name = css; ;) {
    if (seen.has(name)) throw new Error(`alias cycle at ${name}`)
    seen.add(name)
    const found = index.get(name)
    if (!found) throw new Error(`${name} is not a spec variable`)
    const [collection, variable] = found
    const wanted = modeOf(collection.name)
    const mode = collection.modes.includes(wanted) ? wanted : collection.modes[0]
    const value = variable.values[mode]
    if (!('alias' in value)) return { value, opacity }
    if (value.opacity !== undefined) opacity *= value.opacity / 100
    name = value.alias
  }
}

/** A role's tracking in percent of the font size (CSS writes it in em). */
function letterSpacing(R, css) {
  if (!R.has(css)) return {}
  const m = /^(-?[\d.]+)em$/.exec(R.text(css).trim())
  return m ? { letterSpacing: round(Number(m[1]) * 100, 4) } : {}
}

/** One text style per type role (`a63-type-<role>-font-size`), bound to its variables. */
function textStyles(collections, R) {
  const typography = collections.find(c => c.name === 'typography')
  const read = css => resolveSpecValue(collections, css).value
  return typography.variables
    .map(v => /^a63-type-(.+)-font-size$/.exec(v.css))
    .filter(Boolean)
    .map(([, role]) => {
      const css = `a63-type-${role}`
      const weight = read(`${css}-font-weight`).number
      return {
        name: `a63/type/${role}`,
        css,
        family: read('a63-font-app').string,
        style: WEIGHT_STYLE[weight] || 'Regular',
        fontSize: read(`${css}-font-size`).number,
        lineHeight: read(`${css}-line-height`).number,
        ...letterSpacing(R, `${css}-letter-spacing`),
        bind: {
          fontFamily: 'a63-font-app',
          fontSize: `${css}-font-size`,
          lineHeight: `${css}-line-height`,
        },
      }
    })
}

/** @returns {Spec} */
export const buildSpec = () => buildSpecReport().spec
