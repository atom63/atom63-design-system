/**
 * Prints component recipes (ADR 0010, Phase 3) as CSS for the web renderer. A recipe in
 * `components/<name>/recipe.json` is design data: ordered rules that set slot values and part
 * properties by axis value and state. The component's web binding (`<name>.binding.json` beside
 * the stylesheet it writes, in ui-react or mdx) says how the web draws them: the root class, each part's selector, the
 * attribute of each axis and the selectors of each state. Its `native` file is the structure
 * that paints the slots (layout, pseudo-elements, keyframes); the recipe rules go where it
 * says `@recipe`.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import Ajv2020 from 'ajv/dist/2020.js'

import { parse, print } from '../lib/expression.mjs'
import { axesOf } from '../lib/recipe.mjs'

const designDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const root = path.resolve(designDir, '../..')

/**
 * The packages that render components on the web and may hold recipe bindings: ui-react's
 * components (inform's surfaces and widgets' cards among them), and mdx's blocks.
 */
export const webPackages = ['ui-react', 'mdx']

const bindingsUnder = dir =>
  existsSync(path.join(root, dir))
    ? readdirSync(path.join(root, dir), { recursive: true })
        .filter(file => file.endsWith('.binding.json'))
        .map(file => `${dir}/${file.split(path.sep).join('/')}`)
    : []

/**
 * Every web binding of a recipe (`<name>.binding.json` beside the stylesheet it writes, in
 * `src` of a web package), by repository path.
 */
export const recipeBindings = webPackages
  .flatMap(name => bindingsUnder(`packages/${name}/src`))
  .sort()

/**
 * The contract list of an axis (`variant` → `variants`), or the list the recipe's `axisLists`
 * names for it (a Tabs tab's own size takes `sizes`), and the contract field of its default.
 */
export const contractList = (axis, recipe) => recipe?.axisLists?.[axis] ?? `${axis}s`
export const contractDefault = axis => `default${axis[0].toUpperCase()}${axis.slice(1)}`
/**
 * The default of an axis: the contract's `default<Axis>`, or for an axis that is not a prop of
 * the component (a Steps item's state) the recipe's `axisDefaults`.
 */
export const axisDefault = (recipe, defaults, axis) =>
  defaults?.[contractDefault(axis)] ?? recipe.axisDefaults?.[axis]
/**
 * The values of an axis from the contract's lists: a plain list, a `{ values }` list or a
 * `{ concat }` of other lists (Badge's variants); undefined when the contract has none.
 */
export function axisValues(lists, axis, recipe) {
  const valuesOf = name => {
    const list = lists?.[name]
    if (Array.isArray(list)) return list
    if (Array.isArray(list?.values)) return list.values
    if (Array.isArray(list?.concat)) {
      const parts = list.concat.map(valuesOf)
      return parts.every(Array.isArray) ? parts.flat() : undefined
    }
    return undefined
  }
  return valuesOf(contractList(axis, recipe))
}
const RECIPE_MARK = '/* @recipe: the generated recipe rules go here. */'

/**
 * The viewport steps a rule may name under `when.viewport` (policies/viewports.json), narrowest
 * first, each with the media query it holds under.
 */
export const viewportSteps = JSON.parse(
  readFileSync(path.join(designDir, 'policies/viewports.json'), 'utf8')
).steps.map(step => ({ ...step, media: `(min-width: ${step.min})` }))

/**
 * The container steps a rule may name under `when.container` (policies/containers.json), narrowest
 * first, each with the container query it holds under.
 */
export const containerSteps = JSON.parse(
  readFileSync(path.join(designDir, 'policies/containers.json'), 'utf8')
).steps.map(step => ({ ...step, query: `(min-width: ${step.min})` }))

const readJson = file => JSON.parse(readFileSync(path.join(root, file), 'utf8'))

/** A component's contract: the `contract` block of its spec, the one source ui-foundation's JSON is generated from. */
export const specContract = component =>
  readJson(`packages/design/components/${component}/component.json`).contract ?? {}
/**
 * A component contract's lists, with the lists its contract takes from another component's
 * contract by `$ref` (ToggleGroup's tones are Toggle's) resolved beside its own.
 */
export function contractLists(component) {
  const { lists = {}, contract = {} } = specContract(component)
  const borrowed = {}
  for (const [name, value] of Object.entries(contract)) {
    const match = /^\.\/([\w-]+)\.json#\/lists\/([\w-]+)$/.exec(value?.$ref ?? '')
    if (match && !(name in lists)) borrowed[name] = specContract(match[1]).lists[match[2]]
  }
  return { ...borrowed, ...lists }
}
const asList = value => (value === undefined ? [] : Array.isArray(value) ? value : [value])

/**
 * `{a.b-c}` → `var(--a-b-c)`, the way the token build prints a reference. A reference to one of the
 * recipe's own slots (`{mdx-prose.measure}`) takes the prefix its binding prints the slots with
 * (`--mdx-measure`).
 */
const cssOf = (tree, recipe, binding) =>
  print(tree).replace(/\{([^{}]+)\}/g, (_, reference) => {
    const own = `${recipe.component}.`
    return reference.startsWith(own)
      ? `var(${binding.slotPrefix}${reference.slice(own.length)})`
      : `var(--${reference.split('.').join('-')})`
  })

/** Problems in a recipe: its schema, its trees, and axis values and states its contract lacks. */
export function recipeProblems(recipe, file) {
  const ajv = new Ajv2020({ allErrors: true })
  ajv.addSchema(readJson('packages/design/schema/expression.schema.json'))
  const check = ajv.compile(readJson('packages/design/schema/recipe.schema.json'))
  if (!check(recipe))
    return check.errors.map(
      ({ instancePath, message }) => `${file}: ${message} at ${instancePath || '/'}`
    )
  const problems = []
  // A mix weight is a purpose, not a number: it reads a token (one of the --a63-mix-* scale, or a
  // purpose token such as --a63-status-tint), never a literal (decision of 2026-12-14, "按用途"),
  // so the same role mixes the same amount in every component.
  const literalWeights = (node, at) => {
    if (Array.isArray(node)) return node.forEach((item, i) => literalWeights(item, `${at}/${i}`))
    if (!node || typeof node !== 'object') return
    for (const [i, stop] of (node.mix?.stops ?? []).entries())
      if (stop.weight && JSON.stringify(stop.weight).includes('"dim"'))
        problems.push(
          `${file}: a literal mix weight (${print(stop.weight)}) at ${at}/mix/stops/${i}; read a --a63-mix-* token or another purpose token`
        )
    for (const [key, value] of Object.entries(node)) literalWeights(value, `${at}/${key}`)
  }
  literalWeights(recipe, '')
  const { contract: defaults } = specContract(recipe.component)
  const contract = contractLists(recipe.component)
  const listed = contract.states ?? []
  const states = new Set([
    ...(Array.isArray(listed) ? listed : listed.values),
    ...Object.keys(recipe.externalStates ?? {}),
  ])
  for (const axis of recipe.axes) {
    if (!axisValues(contract, axis, recipe))
      problems.push(
        `${file}: axis "${axis}" has no ${contractList(axis, recipe)} list in its contract`
      )
    if (recipe.optionalAxes?.includes(axis)) {
      if (!recipe.axes.includes(axis))
        problems.push(`${file}: optional axis "${axis}" is not one of the recipe's axes`)
      if (axisDefault(recipe, defaults, axis) !== undefined)
        problems.push(
          `${file}: optional axis "${axis}" has a default; an unset axis is its default`
        )
    } else if (axisDefault(recipe, defaults, axis) === undefined)
      problems.push(
        `${file}: axis "${axis}" has no ${contractDefault(axis)} in its contract or default in axisDefaults`
      )
    else if (!axisValues(contract, axis, recipe)?.includes(axisDefault(recipe, defaults, axis)))
      problems.push(`${file}: the default of axis "${axis}" is not one of its values`)
  }
  if (problems.length) return problems
  for (const step of recipe.viewports ?? [])
    if (!viewportSteps.some(({ id }) => id === step))
      problems.push(`${file}: viewport "${step}" is not a step of policies/viewports.json`)
  recipe.rules.forEach((rule, index) => {
    const at = `${file} rule ${index}`
    for (const axis of axesOf(rule)) {
      if (!recipe.axes.includes(axis)) {
        problems.push(`${at}: axis "${axis}" is not one of the recipe's axes`)
        continue
      }
      for (const value of asList(rule.when[axis]))
        if (!axisValues(contract, axis, recipe).includes(value))
          problems.push(`${at}: ${axis} "${value}" is not in the ${recipe.component} contract`)
    }
    if (
      rule.when.viewport !== undefined &&
      !viewportSteps.some(step => step.id === rule.when.viewport)
    )
      problems.push(
        `${at}: viewport "${rule.when.viewport}" is not a step of policies/viewports.json`
      )
    if (
      rule.when.container !== undefined &&
      !containerSteps.some(step => step.id === rule.when.container)
    )
      problems.push(
        `${at}: container "${rule.when.container}" is not a step of policies/containers.json`
      )
    for (const state of [...asList(rule.when.state), ...asList(rule.when.except?.state)])
      if (!states.has(state))
        problems.push(`${at}: state "${state}" is neither in the contract nor in externalStates`)
    for (const [name, tree] of Object.entries({ ...rule.slots, ...rule.properties }))
      if (JSON.stringify(parse(print(tree))) !== JSON.stringify(tree))
        problems.push(`${at}: ${name} does not survive printing; write it as parse() would`)
  })
  return problems
}

/**
 * Where a state is drawn for a rule on `rulePart`: a list of selectors on the root; one
 * `{ part, selectors, media }`; or a list of those, one per part, for a state that shows on
 * several elements (a Dialog's popup and its backdrop both enter). From a list, a rule takes the
 * entry of its own part, else of the nearest part it sits in, else the root's.
 *
 * On a touchscreen a tap leaves `:hover` on what it touched. So a state that is `:hover` in every
 * selector holds only where a pointer can hover, unless its entry names a `media` of its own;
 * `"media": null` keeps it on a touchscreen too (a hover plate, which hides itself there).
 * `"press": true` draws the same look under the finger there (`:active`), for a control with no
 * pressed state of its own.
 */
export function stateEntry(state, rulePart, binding) {
  const entry = stateEntryOf(state, rulePart, binding)
  if (entry.media !== undefined || !entry.selectors.every(isHover)) return entry
  return { ...entry, media: HOVER_MEDIA }
}

const HOVER_MEDIA = '(hover: hover)'
const isHover = selector => selector.replaceAll(':not(:hover)', '').includes(':hover')

function stateEntryOf(state, rulePart, binding) {
  const entry = binding.states[state]
  if (!entry) throw new Error(`${binding.file}: no selector for state "${state}"`)
  if (!Array.isArray(entry)) return { part: 'root', ...entry }
  if (entry.every(item => typeof item === 'string')) return { part: 'root', selectors: entry }
  const entries = entry.map(item => ({ part: 'root', ...item }))
  // The rule's own part, then each part it sits in (a Carousel dot's mark is inside the dot).
  const around = [rulePart]
  for (let name = rulePart; name && name !== 'root';) {
    const part = binding.parts[name]
    name = typeof part === 'string' ? 'root' : part?.at !== undefined ? null : part?.in
    if (name) around.push(name)
  }
  if (!around.includes('root')) around.push('root')
  const own = around.map(name => entries.find(item => item.part === name)).find(Boolean)
  if (!own)
    throw new Error(
      `${binding.file}: state "${state}" is drawn on no part a rule on "${rulePart}" can test`
    )
  return own
}

/**
 * The selector list of one rule: every combination of its axis values and state selectors. An
 * axis or state the binding marks on the root (a string or a list) goes on the root; one marked
 * on a part (`{ part, attribute }` or `{ part, selectors }`) goes on that part's element, and only
 * a rule on that part can test it.
 */
export function selectorOf(rule, binding) {
  const rulePart = rule.part ?? 'root'
  // A part is a selector after the root, or `{ in, selector }`: a selector after another part,
  // whose own conditions (an item's state) then go on that part's segment; or `{ at }`: an
  // element of its own, which may stand outside the root (Field's set, legend and label).
  const entryOf = name => {
    const entry = binding.parts[name]
    if (entry === undefined) throw new Error(`${binding.file}: no selector for part "${name}"`)
    if (typeof entry === 'string') return { in: 'root', selector: entry }
    return entry.at !== undefined ? { in: null, selector: entry.at } : entry
  }
  const chain = []
  for (let name = rulePart; name !== 'root' && name !== null; name = entryOf(name).in) {
    if (chain.includes(name)) throw new Error(`${binding.file}: part "${name}" is inside itself`)
    chain.unshift(name)
  }
  if (rulePart === 'root') entryOf('root')
  // A root may be a list: its selectors each keep their own weight (Input's styled box outweighs a
  // single class, as it always has; the group does not), where one :is() would give both the larger.
  const roots = asList(binding.root)
  let head = roots
  const tails = new Map(chain.map(name => [name, ['']]))
  const add = (on, suffixes, what) => {
    if (on === 'root') head = head.flatMap(prefix => suffixes.map(s => `${prefix}${s}`))
    else if (tails.has(on))
      tails.set(
        on,
        tails.get(on).flatMap(prefix => suffixes.map(s => `${prefix}${s}`))
      )
    else
      throw new Error(
        `${binding.file}: ${what} is drawn on part "${on}"; a rule on part "${rulePart}" cannot test it`
      )
  }
  const axisOf = axis => {
    const entry = binding.axes[axis]
    if (!entry) throw new Error(`${binding.file}: no attribute for axis "${axis}"`)
    return typeof entry === 'string'
      ? { part: 'root', attribute: entry }
      : { part: 'root', ...entry }
  }
  const stateOf = state => stateEntry(state, rulePart, binding)
  for (const axis of axesOf(rule)) axisOf(axis)
  // In the binding's axis order, so a selector reads the same whatever order the rule names them.
  for (const axis of Object.keys(binding.axes)) {
    const values = asList(rule.when[axis])
    if (values.length === 0) continue
    // An axis is an attribute, or a class with the value at its end (`{ class: 'a63-Toast--' }`)
    // where the element takes no attribute of ours (Sonner renders the toast).
    // An attribute axis may name the value the element carries for each of the recipe's values
    // (`values: { status: 'true' }`), where a library writes its own (Sonner's data-rich-colors).
    // An axis may also be an attribute its parent carries (`{ parent: 'data-widget-surface-size' }`),
    // where the element itself takes none: `:is([attr='v'] > *)` keeps the weight of the parent test.
    const { part: on, attribute, class: prefix, parent, values: written = {} } = axisOf(axis)
    add(
      on,
      values.map(value =>
        parent !== undefined
          ? `:is([${parent}='${written[value] ?? value}'] > *)`
          : prefix === undefined
            ? `[${attribute}='${written[value] ?? value}']`
            : `.${prefix}${value}`
      ),
      `axis "${axis}"`
    )
  }
  const states = asList(rule.when.state).map(state => ({ state, ...stateOf(state) }))
  if (states.length > 0) {
    const on = states[0].part
    if (states.some(s => s.part !== on))
      throw new Error(
        `${binding.file}: the states ${states.map(s => s.state).join(', ')} are drawn on different parts`
      )
    add(
      on,
      states.flatMap(s => s.selectors),
      `state "${states.map(s => s.state).join('" or "')}"`
    )
  }
  if (rule.when.except) {
    const { part: on, selectors } = stateOf(rule.when.except.state)
    add(on, [`:where(:not(${selectors.join(', ')}))`], `state "${rule.when.except.state}"`)
  }
  // A part of its own stands alone, unless the rule tests the root: then it is the part inside
  // a root that meets those conditions (a FieldLabel inside a disabled Field).
  const standalone = chain.length > 0 && entryOf(chain[0]).in === null
  const rootTested = head.some(prefix => !roots.includes(prefix))
  let selectors = standalone
    ? rootTested
      ? head.map(prefix => `${prefix} `)
      : ['']
    : rulePart === 'root'
      ? head.map(prefix => `${prefix}${entryOf('root').selector}`)
      : head
  for (const name of chain)
    selectors = selectors.flatMap(prefix =>
      tails.get(name).map(suffix => `${prefix}${entryOf(name).selector}${suffix}`)
    )
  return selectors.join(',\n')
}

/** CSS one level in. */
const indent = css => css.replace(/^(?=.)/gm, '  ')

const comment = (text, indent = '') => `${indent}/* ${text.replaceAll('*/', '* /')} */\n`

/**
 * Whether a rule's properties go on the element's inline style instead of the stylesheet: the
 * binding's `inline` part, at rest (no state), where a third-party sheet that is not in a cascade
 * layer paints the same properties (Sonner's toast). Its slots stay in the stylesheet.
 */
const inlined = (rule, binding) =>
  binding.inline !== undefined &&
  (rule.part ?? 'root') === binding.inline.part &&
  rule.when.state === undefined &&
  rule.when.except === undefined

/**
 * The custom-property prefix of the slots a rule on `part` sets: the binding's, unless the part
 * names its own `slotPrefix`. A part that is another component (ScrollableList's chevron is a
 * Button) sets that component's slots, which its own recipe then draws from.
 */
export function slotPrefixOf(part, binding) {
  const entry = binding.parts?.[part]
  return (entry && typeof entry === 'object' && entry.slotPrefix) || binding.slotPrefix
}

/** One rule as CSS: its description, then the slots and the properties, each with its note. */
function ruleCss(rule, recipe, binding) {
  const notes = rule.notes ?? {}
  const lines = []
  const prefix = slotPrefixOf(rule.part ?? 'root', binding)
  for (const [slot, tree] of Object.entries(rule.slots ?? {})) {
    if (notes[slot]) lines.push(comment(notes[slot], '  ').trimEnd())
    lines.push(`  ${prefix}${slot}: ${cssOf(tree, recipe, binding)};`)
  }
  // A part the binding lists as `important` is painted by a sheet outside the cascade layers
  // (Sonner's), which a layered rule beats only with !important.
  const important = binding.important?.includes(rule.part ?? 'root') ? ' !important' : ''
  const properties = inlined(rule, binding) ? {} : (rule.properties ?? {})
  for (const [property, tree] of Object.entries(properties)) {
    if (notes[property]) lines.push(comment(notes[property], '  ').trimEnd())
    lines.push(`  ${property}: ${cssOf(tree, recipe, binding)}${important};`)
  }
  if (lines.length === 0) return ''
  const head = rule.description ? comment(rule.description) : ''
  const selector = selectorOf(rule, binding)
  const css = `${selector} {\n${lines.join('\n')}\n}\n`
  const container = containerSteps.find(step => step.id === rule.when.container)?.query
  const contained = container ? `@container ${container} {\n${indent(css)}}\n` : css
  const media = mediaOf(rule, binding)
  if (!media) return `${head}${contained}`
  const pressed = asList(rule.when.state).some(
    state => stateEntry(state, rule.part ?? 'root', binding).press
  )
    ? `@media ${media.replace(HOVER_MEDIA, '(hover: none)')} {\n${indent(
        contained.replace(selector, selector.replaceAll(':hover', ':active'))
      )}}\n`
    : ''
  return `${head}@media ${media} {\n${indent(contained)}}\n${pressed}`
}

/**
 * The media query a rule is drawn under, if any: its viewport step's width, and its states'
 * query, both where it names both. A state the binding marks as `{ selectors, media }` holds only
 * where the query matches (hover only where a pointer can hover, so a tap does not leave it
 * behind). The states of one rule share their query.
 */
export function mediaOf(rule, binding) {
  const queries = new Set(
    asList(rule.when.state).map(
      state => stateEntry(state, rule.part ?? 'root', binding).media ?? undefined
    )
  )
  if (queries.size > 1)
    throw new Error(`${binding.file}: the states of one rule are drawn under different media`)
  const viewport = viewportSteps.find(step => step.id === rule.when.viewport)?.media
  const media = [viewport, [...queries][0]].filter(Boolean)
  return media.length ? media.join(' and ') : undefined
}

/** The web output of each binding: `{ output, css, problems }`, unformatted. */
export function renderRecipes() {
  return recipeBindings.map(bindingFile => {
    const binding = { ...readJson(bindingFile), file: bindingFile }
    const dir = path.dirname(bindingFile)
    const recipe = readJson(binding.recipe)
    const problems = recipeProblems(recipe, binding.recipe)
    const nativeFile = path.join(dir, binding.native)
    const native = readFileSync(path.join(root, nativeFile), 'utf8')
    if (!native.includes(RECIPE_MARK))
      problems.push(`${nativeFile}: has no "${RECIPE_MARK}" line to place the recipe at`)
    const output = path.join(dir, binding.output)
    if (problems.length) return { output, css: null, problems }
    const banner = [
      '/*',
      ` * GENERATED by \`pnpm generate:design\` from ${binding.recipe} (the recipe)`,
      ` * and ${nativeFile} (the structure), through ${path.basename(bindingFile)}.`,
      ' * Never edit this file; `pnpm check:generated` fails when it differs.',
      ' */',
      '',
    ].join('\n')
    const rules = recipe.rules
      .map(rule => ruleCss(rule, recipe, binding))
      .filter(Boolean)
      .join('\n')
    // The custom properties a caller may set, with their defaults, on the scopes the binding
    // names (outside the root, where a caller sets them).
    const aliases = Object.entries(recipe.aliases ?? {})
    if (aliases.length && !binding.aliasScopes?.length)
      return {
        output,
        css: null,
        problems: [
          `${bindingFile}: the recipe declares aliases but the binding names no aliasScopes`,
        ],
      }
    const aliasBlock = aliases.length
      ? `${binding.aliasScopes.join(',\n')} {\n${aliases
          .map(([name, tree]) => `  ${name}: ${cssOf(tree, recipe, binding)};`)
          .join('\n')}\n}\n\n`
      : ''
    const recipeBlock = `/* ── Recipe: ${binding.recipe} ── */\n\n${aliasBlock}${rules}`
    const inline = binding.inline ? inlineStyles(recipe, binding, dir) : null
    if (inline?.problems.length) return { output, css: null, problems: inline.problems }
    return {
      output,
      css: banner + native.replace(RECIPE_MARK, recipeBlock),
      problems,
      ...(inline ? { inline: { output: inline.output, ts: inline.ts } } : {}),
    }
  })
}

const camel = property => property.replace(/-([a-z])/g, (_, c) => c.toUpperCase())

/**
 * The inline output of a binding with `inline: { part, axis, output, export }`: the properties
 * its part takes at rest in each value of one axis, as a TypeScript module the component spreads
 * on the element's style (Toaster passes it to Sonner's toastOptions.style). The rules resolve as
 * the interpreter resolves them: more conditions win, then the later rule.
 */
function inlineStyles(recipe, binding, dir) {
  const { part, axis, output, export: name } = binding.inline
  const file = `${binding.file}: inline`
  const problems = []
  const rules = recipe.rules.filter(rule => inlined(rule, binding) && rule.properties)
  for (const rule of rules)
    for (const other of axesOf(rule))
      if (other !== axis)
        problems.push(`${file}: a rule on "${part}" names axis "${other}", not "${axis}"`)
  const values = axisValues(contractLists(recipe.component), axis, recipe)
  if (!values) problems.push(`${file}: axis "${axis}" has no values`)
  if (problems.length) return { problems }
  const styles = {}
  for (const value of values) {
    const holding = rules
      .map((rule, index) => ({ rule, index, weight: axesOf(rule).length }))
      .filter(
        ({ rule }) => rule.when[axis] === undefined || asList(rule.when[axis]).includes(value)
      )
      .sort((a, b) => a.weight - b.weight || a.index - b.index)
    const style = {}
    for (const { rule } of holding)
      for (const [property, tree] of Object.entries(rule.properties))
        style[camel(property)] = cssOf(tree, recipe, binding)
    styles[value] = Object.fromEntries(Object.entries(style).sort(([a], [b]) => a.localeCompare(b)))
  }
  // A module only a client component imports carries its directive, so the build keeps that
  // component's 'use client' boundary in the file they share (scripts/design-system/lib/use-client.mjs).
  const ts = [
    ...(binding.inline.directive ? [`'${binding.inline.directive}'`, ''] : []),
    '/*',
    ` * GENERATED by \`pnpm generate:design\` from ${binding.recipe} through`,
    ` * ${path.basename(binding.file)}: the properties of the ${part} at rest, per ${axis}, for its`,
    ' * inline style. Never edit this file; `pnpm check:generated` fails when it differs.',
    ' */',
    '',
    `export const ${name} = ${JSON.stringify(styles, null, 2)} as const satisfies Record<string, Record<string, string>>`,
    '',
  ].join('\n')
  return { output: path.join(dir, output), ts, problems: [] }
}
