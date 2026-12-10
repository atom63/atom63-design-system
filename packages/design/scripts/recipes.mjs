/**
 * Prints component recipes (ADR 0010, Phase 3) as CSS for the web renderer. A recipe in
 * `components/<name>/recipe.json` is design data: ordered rules that set slot values and part
 * properties by axis value and state. The component's web binding (`<name>.binding.json` in
 * @atom63/ui-react) says how the web draws them: the root class, each part's selector, the
 * attribute of each axis and the selectors of each state. Its `native` file is the structure
 * that paints the slots (layout, pseudo-elements, keyframes); the recipe rules go where it
 * says `@recipe`.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import Ajv2020 from 'ajv/dist/2020.js'

import { parse, print } from '../lib/expression.mjs'

const designDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const root = path.resolve(designDir, '../..')

/** Every web binding of a recipe, by repository path. */
export const recipeBindings = ['packages/ui-react/src/components/button/button.binding.json']

const AXES = ['variant', 'size', 'shape', 'tone']
const CONTRACT_LISTS = { variant: 'variants', size: 'sizes', shape: 'shapes', tone: 'tones' }
const RECIPE_MARK = '/* @recipe: the generated recipe rules go here. */'

const readJson = file => JSON.parse(readFileSync(path.join(root, file), 'utf8'))
const asList = value => (value === undefined ? [] : Array.isArray(value) ? value : [value])

/** `{a.b-c}` → `var(--a-b-c)`, the way the token build prints a reference. */
const cssOf = tree =>
  print(tree).replace(/\{([^{}]+)\}/g, (_, reference) => `var(--${reference.split('.').join('-')})`)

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
  const contract = readJson(
    `packages/ui-foundation/contracts/components/${recipe.component}.json`
  ).lists
  const states = new Set([...contract.states.values, ...Object.keys(recipe.externalStates ?? {})])
  recipe.rules.forEach((rule, index) => {
    const at = `${file} rule ${index}`
    for (const axis of AXES)
      for (const value of asList(rule.when[axis]))
        if (!contract[CONTRACT_LISTS[axis]].includes(value))
          problems.push(`${at}: ${axis} "${value}" is not in the ${recipe.component} contract`)
    for (const state of [...asList(rule.when.state), ...asList(rule.when.except?.state)])
      if (!states.has(state))
        problems.push(`${at}: state "${state}" is neither in the contract nor in externalStates`)
    for (const [name, tree] of Object.entries({ ...rule.slots, ...rule.properties }))
      if (JSON.stringify(parse(print(tree))) !== JSON.stringify(tree))
        problems.push(`${at}: ${name} does not survive printing; write it as parse() would`)
  })
  return problems
}

/** The selector list of one rule: every combination of its axis values and state selectors. */
export function selectorOf(rule, binding) {
  let alternatives = [binding.root]
  for (const axis of AXES) {
    const values = asList(rule.when[axis])
    if (values.length === 0) continue
    alternatives = alternatives.flatMap(prefix =>
      values.map(value => `${prefix}[${binding.axes[axis]}='${value}']`)
    )
  }
  const states = asList(rule.when.state)
  if (states.length > 0)
    alternatives = alternatives.flatMap(prefix =>
      states.flatMap(state => {
        const selectors = binding.states[state]
        if (!selectors) throw new Error(`${binding.file}: no selector for state "${state}"`)
        return selectors.map(selector => `${prefix}${selector}`)
      })
    )
  if (rule.when.except) {
    const excluded = binding.states[rule.when.except.state]
    alternatives = alternatives.map(prefix => `${prefix}:where(:not(${excluded.join(', ')}))`)
  }
  const part = binding.parts[rule.part ?? 'root']
  if (part === undefined) throw new Error(`${binding.file}: no selector for part "${rule.part}"`)
  return alternatives.map(selector => `${selector}${part}`).join(',\n')
}

const comment = (text, indent = '') => `${indent}/* ${text.replaceAll('*/', '* /')} */\n`

/** One rule as CSS: its description, then the slots and the properties, each with its note. */
function ruleCss(rule, binding) {
  const notes = rule.notes ?? {}
  const lines = []
  for (const [slot, tree] of Object.entries(rule.slots ?? {})) {
    if (notes[slot]) lines.push(comment(notes[slot], '  ').trimEnd())
    lines.push(`  ${binding.slotPrefix}${slot}: ${cssOf(tree)};`)
  }
  for (const [property, tree] of Object.entries(rule.properties ?? {})) {
    if (notes[property]) lines.push(comment(notes[property], '  ').trimEnd())
    lines.push(`  ${property}: ${cssOf(tree)};`)
  }
  const head = rule.description ? comment(rule.description) : ''
  return `${head}${selectorOf(rule, binding)} {\n${lines.join('\n')}\n}\n`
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
    const rules = recipe.rules.map(rule => ruleCss(rule, binding)).join('\n')
    const recipeBlock = `/* ── Recipe: ${binding.recipe} ── */\n\n${rules}`
    return { output, css: banner + native.replace(RECIPE_MARK, recipeBlock), problems }
  })
}
