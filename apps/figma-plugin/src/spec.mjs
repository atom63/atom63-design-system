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
 * @typedef {{ name: string, css: string, family: string, weight: number, fontSize: number,
 *   lineHeight: number, letterSpacing?: number,
 *   bind: { fontFamily: string, fontSize: string, lineHeight: string } }} TextStyleSpec
 *   `weight` is the CSS font weight (the engine finds the family's style for it); letterSpacing is in percent.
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
import { LAYER_ORDER, rulesOf, walk } from './dtcg.mjs'
import { sources } from './sources.mjs'
import { tokenResolver } from '../../../packages/design/scripts/derivation-values.mjs'

export { LAYER_ORDER }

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

const brands = ['blue', 'orange', 'green', 'pink', 'violet', 'rose']

/** The themes: `default` (no theme attribute) and one per `themes/<name>.resolver.json`. */
export const THEMES = [
  'default',
  ...sources
    .map(([source]) => /^themes\/(.+)\.resolver\.json$/.exec(source))
    .filter(Boolean)
    .map(m => m[1]),
]
const themeState = theme => (theme === 'default' ? {} : { attrs: { 'data-a63-theme': theme } })
const brandState = brand => ({ attrs: { 'data-a63-brand': brand } })

/** Two root-element states together: classes, attributes and media of both. */
function mergeState(a = {}, b = {}) {
  return {
    classes: [...new Set([...(a.classes ?? []), ...(b.classes ?? [])])],
    attrs: { ...a.attrs, ...b.attrs },
    media: [...new Set([...(a.media ?? []), ...(b.media ?? [])])],
  }
}

/**
 * The primary action reads the brand's step, and a theme may give it one per light and dark
 * (Terminal does), so it switches with the semantics, not with the brand alone.
 */
const isPrimary = name => /^a63-action-primary(-hover|-foreground)?$/.test(name)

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
    from: [
      ['tokens/brand-ramp.resolver.json'],
      ['tokens/brand-action.resolver.json', name => !isPrimary(name)],
    ],
  },
  {
    // No tokens of its own: the theme steps of variables whose value depends on the theme
    // (`look/…`, see liftValues). A frame picks its theme here.
    name: 'theme',
    hidden: false,
    modes: THEMES.map(theme => [theme, themeState(theme)]),
    from: [],
  },
  {
    name: 'semantics',
    hidden: false,
    modes: [
      ['Light', {}],
      ['Dark', { classes: ['dark'], attrs: { 'data-a63-mode': 'dark' } }],
    ],
    from: [
      ['tokens/semantics.resolver.json', (name, type) => type === 'color'],
      ['tokens/brand-action.resolver.json', isPrimary],
    ],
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
    // `theme`, the default, follows the theme's own corners; the others are a choice over it.
    modes: ['theme', 'none', 'subtle', 'default', 'round'].map(r => [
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

/**
 * The axes a collection's variables are lifted along: every axis that is not the
 * collection's own. Primitives hold raw values and depend on none.
 */
const LIFT = { primitives: [], brand: ['theme'], theme: [] }
const axesOf = collection => LIFT[collection] ?? ['theme', 'brand']

/** Values that hold for every collection's default mode, named in descriptions. */
const DEFAULTS = 'surface gray, surface tint 0%, font and type scale'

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

  // 2. Values per mode and per look: each mode of a collection is evaluated under every theme
  //    and brand it does not own (`axesOf`), an alias where the CSS reads another spec
  //    variable (or a derive that comes to the same value), the computed value otherwise.
  const resolvers = new Map()
  const resolverOf = state => {
    const key = JSON.stringify(state)
    if (!resolvers.has(key)) {
      const winners = cascade(rootState(state))
      // Derivations are evaluated from their trees by packages/design, not from CSS text.
      resolvers.set(key, { ...resolverFor(winners), evaluate: tokenResolver(winners) })
    }
    return resolvers.get(key)
  }
  const gridOf = (collection, state) => {
    const axes = axesOf(collection.name)
    const themes = axes.includes('theme') ? THEMES : [THEMES[0]]
    const brandList = axes.includes('brand') ? brands : [null]
    return themes.map(theme =>
      brandList.map(brand => ({
        theme,
        brand,
        state: mergeState(mergeState(state, themeState(theme)), brand ? brandState(brand) : {}),
      }))
    )
  }
  const pending = COLLECTIONS.map((collection, index) => {
    const variables = []
    for (const [css, meta] of members[index]) {
      const type = FIGMA_TYPE[meta.type]
      const grids = {}
      const notes = new Set()
      let failure = null
      for (const [mode, state] of collection.modes) {
        const grid = gridOf(collection, state)
        try {
          // The default look must evaluate; another look that cannot takes the default's value.
          const first = grid[0][0]
          first.value = valueOf(css, type, resolverOf(first.state), typeOf, notes)
          for (const cell of grid.flat().slice(1)) {
            try {
              cell.value = valueOf(css, type, resolverOf(cell.state), typeOf, notes)
            } catch (error) {
              if (!(error instanceof Unevaluable)) throw error
              cell.value = first.value
            }
          }
        } catch (error) {
          if (!(error instanceof Unevaluable)) throw error
          failure = `${mode}: ${error.message}`
          break
        }
        grids[mode] = grid
      }
      if (failure) {
        skipped.push({ name: css, collection: collection.name, reason: failure })
        continue
      }
      const name = meta.path.join('/')
      const description = [meta.description, ...notes].filter(Boolean).join('\n\n')
      variables.push({ name, css, type, grids, description })
    }
    return { collection, variables }
  })

  // 3. Aliases to variables that were skipped fall back to their computed values.
  const inSpec = new Set(pending.flatMap(p => p.variables.map(v => v.css)))
  for (const { variables } of pending)
    for (const variable of variables)
      for (const cell of Object.values(variable.grids).flat(2))
        if ('alias' in cell.value && !inSpec.has(cell.value.alias))
          cell.value = toSpecValue(
            variable.type,
            evalAs(variable.type, resolverOf(cell.state).text(variable.css))
          )

  // 4. A value that depends on the theme or the brand is lifted into those collections.
  const helpers = { theme: [], brand: [] }
  const collections = pending.map(({ collection, variables }) => ({
    name: collection.name,
    modes: collection.modes.map(([mode]) => mode),
    variables: variables.map(({ name, css, type, grids, description }) => {
      const values = {}
      for (const [mode, grid] of Object.entries(grids))
        values[mode] = liftValues({ name, type, mode, grid, helpers, origin: collection.name })
      return {
        name,
        css,
        type,
        values,
        scopes: scopesFor(collection.name, name, type),
        ...(description ? { description } : {}),
      }
    }),
    hiddenFromPublishing: collection.hidden,
  }))
  // A step reached only through its token's own mode reads another token of that collection
  // in the same mode: write that token's value there instead of an alias back into the
  // collection, so the collections still sync in order (brand, theme, then the rest).
  const owner = new Map(collections.flatMap(c => c.variables.map(v => [v.css, [c.name, v]])))
  for (const step of [...helpers.theme, ...helpers.brand]) {
    const [origin, mode] = step.origin
    delete step.origin
    for (const key of Object.keys(step.values)) {
      for (let guard = 0; guard < 20; guard++) {
        const value = step.values[key]
        const target = 'alias' in value && owner.get(value.alias)
        if (!target || target[0] !== origin) break
        step.values[key] = target[1].values[mode]
      }
    }
  }
  for (const collection of collections)
    if (helpers[collection.name]) collection.variables.push(...helpers[collection.name])

  return {
    spec: {
      collections,
      effectStyles: effectStyles(bySource),
      textStyles: textStyles(collections, resolverFor(cascade(rootState()))),
    },
    skipped,
  }
}

/** True when two spec values are the same within Figma's tolerances. */
export function sameSpecValue(x, y) {
  if ('alias' in x || 'alias' in y)
    return x.alias === y.alias && (x.opacity ?? 100) === (y.opacity ?? 100)
  if ('color' in x && 'color' in y)
    return ['r', 'g', 'b', 'a'].every(k => Math.abs(x.color[k] - y.color[k]) <= 0.5 / 255)
  if ('number' in x && 'number' in y) return Math.abs(x.number - y.number) <= 1e-6
  return JSON.stringify(x) === JSON.stringify(y)
}

/**
 * One mode's value of a variable from its grid (themes × brands, see buildSpecReport step 2).
 * When every look agrees, that value. Otherwise an alias to a helper variable that holds the
 * value per theme in the `theme` collection, or per brand in the `brand` collection; a helper
 * per theme whose brands differ aliases one per brand in turn. Figma resolves each step in the
 * mode the frame has picked for that collection, so a frame set to aqua, rose and Dark reads the
 * aqua/rose/dark look without a collection holding all sixty looks as modes.
 */
function liftValues({ name, type, mode, grid, helpers, origin }) {
  const same = sameSpecValue
  const themeVaries = grid.some(row => row.some((cell, b) => !same(cell.value, grid[0][b].value)))
  const brandVaries = grid.some(row => row.some(cell => !same(cell.value, row[0].value)))
  const helper = (collection, path, keyOf, cells) => {
    const variableName = `look/${name}/${path.join('/')}`
    helpers[collection].push({
      name: variableName,
      css: cssName(variableName),
      type,
      values: Object.fromEntries(cells.map(cell => [keyOf(cell), cell.value])),
      scopes: [],
      origin: [origin, mode],
      description: `The value of ${cssName(name)} in ${[mode, ...path.slice(1)].join(', ')}, per ${collection}. Generated: a step of ${cssName(name)}, not for picking.`,
    })
    return { alias: cssName(variableName) }
  }
  if (!themeVaries && !brandVaries) return grid[0][0].value
  if (!themeVaries) return helper('brand', [mode], cell => cell.brand, grid[0])
  return helper(
    'theme',
    [mode],
    cell => cell.theme,
    grid.map(row =>
      row.every(cell => same(cell.value, row[0].value))
        ? row[0]
        : { theme: row[0].theme, value: helper('brand', [mode, row[0].theme], c => c.brand, row) }
    )
  )
}

/** The spec value of one variable in one mode (see buildSpecReport step 2). */
function valueOf(css, type, R, typeOf, notes) {
  const winner = R.winner(css)
  if (!winner) throw new Unevaluable('not declared in this mode')
  const meta = winner.meta
  const aliasable = meta && meta.alias && typeOf.get(meta.alias) === type
  if (meta && meta.derive === undefined && aliasable) return { alias: meta.alias }
  if (!meta || meta.derive === undefined) return toSpecValue(type, evalAs(type, R.text(css)))
  // A derivation: its tree evaluated by packages/design (the values derivations.json holds).
  let value
  try {
    value = asFigma(type, R.evaluate(css))
  } catch (error) {
    if (!(error instanceof Unevaluable) || !error.viewport) throw error
    // It needs something Figma has no value for (a viewport width): write the token's plain
    // $value and say so.
    value = evalAs(type, substituteOwn(meta.plain, R))
    notes.add(`CSS computes ${meta.derive}; Figma holds its $value.`)
    return aliasable ? { alias: meta.alias } : toSpecValue(type, value)
  }
  if (aliasable) {
    try {
      if (sameValue(value, asFigma(type, R.evaluate(meta.alias)))) return { alias: meta.alias }
    } catch (error) {
      if (!(error instanceof Unevaluable)) throw error
    }
  }
  notes.add(
    `Computed from ${meta.derive}; Figma holds the computed value for each look, with ${DEFAULTS}.`
  )
  return toSpecValue(type, value)
}

/** A packages/design value (lib/evaluate.mjs) as the value of a Figma variable type. */
function asFigma(type, value) {
  if (value === undefined) throw new Unevaluable('not set in this look')
  if (type === 'COLOR' && value.kind === 'color') return value
  if (type === 'STRING' && value.kind === 'fontFamily')
    return { kind: 'string', v: figmaFamily(value.v[0]) }
  if (value.kind === 'number') {
    if (type === 'TIMING' && value.unit === 'ms') return { kind: 'number', v: value.v / 1000 }
    if (type === 'FLOAT' && (value.unit === 'px' || value.unit === ''))
      return { kind: 'number', v: value.v }
  }
  throw new Unevaluable(`a ${value.kind}${value.unit ? ` in ${value.unit}` : ''} as ${type}`)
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
        weight,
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
