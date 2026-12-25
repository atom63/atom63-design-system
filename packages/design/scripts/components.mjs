/**
 * Components as design data (ADR 0010, Phase 3): `components/<name>/component.json` holds a
 * component's anatomy, states, behaviour, outcomes and motion; `recipe.json` beside it holds its
 * look. `completenessProblems()` is `pnpm check:completeness`: it fails where the two disagree with
 * each other, with the component's contract, with the web binding and stylesheet, or with the tests
 * they name. `crossRendererProjection()` prints the contract's `crossRenderer` block from the spec,
 * which `pnpm generate:design` writes into packages/ui-foundation.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import Ajv2020 from 'ajv/dist/2020.js'

import { print } from '../lib/expression.mjs'
import { effectiveOrder } from '../lib/recipe.mjs'
import { recipeBindings } from './recipes.mjs'

import { conformanceProblems, renderersProblems } from './conformance.mjs'

const designDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const root = path.resolve(designDir, '../..')
const uiReactRequire = createRequire(path.join(root, 'packages/ui-react/package.json'))

export const readJson = file => JSON.parse(readFileSync(path.join(root, file), 'utf8'))
const asList = value => (value === undefined ? [] : Array.isArray(value) ? value : [value])
const AXES = ['variant', 'size', 'shape', 'tone']

/** Every component with a spec, by name. */
export function specComponents() {
  const dir = path.join(designDir, 'components')
  return readdirSync(dir, { withFileTypes: true })
    .filter(
      entry => entry.isDirectory() && existsSync(path.join(dir, entry.name, 'component.json'))
    )
    .map(entry => entry.name)
    .sort()
}

export const contractFile = name => `packages/ui-foundation/contracts/components/${name}.json`
export const specFile = name => `packages/design/components/${name}/component.json`
const recipeFile = name => `packages/design/components/${name}/recipe.json`

function validator() {
  const ajv = new Ajv2020({ allErrors: true })
  ajv.addSchema(readJson('packages/design/schema/expression.schema.json'))
  return ajv.compile(readJson('packages/design/schema/component.schema.json'))
}

/** Every token reference in a tree, as a CSS custom property name. */
function tokenRefs(tree, acc = []) {
  if (tree && typeof tree === 'object') {
    if (typeof tree.ref === 'string') acc.push(`--${tree.ref.split('.').join('-')}`)
    for (const value of Object.values(tree)) tokenRefs(value, acc)
  }
  return acc
}

/** Whether two rules can apply to the same element: no axis they both name is disjoint. */
const axesOverlap = (a, b) =>
  AXES.every(axis => {
    const left = asList(a.when[axis])
    const right = asList(b.when[axis])
    return !left.length || !right.length || left.some(value => right.includes(value))
  })

/**
 * Problems with one component's spec, in the light of everything it is bound to. `unbound` reads
 * the component as if no recipe binding drew it (its own hand-written stylesheet decides).
 */
export function componentProblems(
  name,
  { tokens, check = validator(), spec, contract, unbound = false } = {}
) {
  const file = specFile(name)
  spec ??= readJson(file)
  if (!check(spec))
    return check.errors.map(
      ({ instancePath, message }) => `${file}: ${message} at ${instancePath || '/'}`
    )
  const problems = []
  const at = message => problems.push(`${file}: ${message}`)
  if (spec.component !== name)
    at(`names component "${spec.component}" but sits in components/${name}`)
  // The spec's own `contract` block is the contract; ui-foundation's JSON is generated from it.
  contract ??= spec.contract
  if (!contract) {
    at('has no `contract` block')
    return problems
  }
  // Usage: every component it names has a spec, and axis guidance names only contract values.
  const known = specComponents()
  for (const related of spec.usage.related) {
    if (related === name) at('usage lists itself as related')
    else if (!known.includes(related))
      at(`usage names related component "${related}", which has no spec`)
  }
  for (const { case: situation, use } of spec.usage.whenNot) {
    if (use === name) at(`usage sends "${situation}" back to itself`)
    else if (use && !known.includes(use))
      at(`usage sends "${situation}" to "${use}", which has no spec`)
  }
  const listValues = list => (Array.isArray(list) ? list : list?.values)
  const axisValues = {
    size: listValues(contract.lists?.sizes),
    state: listValues(contract.lists?.states),
    variant: listValues(contract.lists?.variants),
  }
  for (const [axis, lines] of Object.entries(spec.usage.axes ?? {}))
    for (const value of Object.keys(lines))
      if (!axisValues[axis]?.includes(value))
        at(`usage gives a line for ${axis} "${value}", which the contract does not list`)
  const recipe = existsSync(path.join(root, recipeFile(name))) ? readJson(recipeFile(name)) : null
  const bindingFile = unbound
    ? undefined
    : recipeBindings.find(b => readJson(b).recipe === recipeFile(name))
  const binding = bindingFile ? readJson(bindingFile) : null
  const stylesheet = binding
    ? readFileSync(path.join(root, path.dirname(bindingFile), binding.output), 'utf8')
    : null
  // Without a recipe binding, the component's own stylesheet still says whether it animates.
  const ownCss = `packages/ui-react/src/components/${name}/${name}.css`
  const drawnBy = binding?.output ?? ownCss
  const sheet =
    stylesheet ??
    (existsSync(path.join(root, ownCss)) ? readFileSync(path.join(root, ownCss), 'utf8') : null)

  // States: the contract's, plus the external ones, each placed in the precedence and drawn.
  const states = spec.states.values
  const stateNames = Object.keys(states)
  const listed = contract.lists?.states
  const contractStates = (Array.isArray(listed) ? listed : listed?.values) ?? []
  for (const state of contractStates)
    if (!states[state]) at(`state "${state}" from the contract is missing`)
  for (const [state, value] of Object.entries(states)) {
    if (value.external) {
      if (contractStates.includes(state))
        at(`state "${state}" is in the contract, so it is not external`)
      if (recipe && !recipe.externalStates?.[state])
        at(`external state "${state}" is not in the recipe's externalStates`)
    } else if (listed && !contractStates.includes(state)) {
      at(`state "${state}" is not in the contract; mark it external if the caller sets it`)
    }
    for (const implied of value.implies ?? [])
      if (!states[implied]) at(`state "${state}" implies unknown state "${implied}"`)
  }
  for (const state of Object.keys(recipe?.externalStates ?? {}))
    if (!states[state]?.external)
      at(`the recipe's external state "${state}" is not an external state here`)
  const precedence = spec.states.precedence
  for (const state of stateNames)
    if (!precedence.includes(state)) at(`state "${state}" has no place in states.precedence`)
  for (const state of precedence)
    if (!states[state]) at(`states.precedence names unknown state "${state}"`)
  // A state that implies another refines it, so it comes first.
  for (const [state, value] of Object.entries(states))
    for (const implied of value.implies ?? [])
      if (precedence.indexOf(implied) < precedence.indexOf(state))
        at(`state "${state}" implies "${implied}", so it must come before it in states.precedence`)

  // A component that composes another draws with that component's recipe (SearchField is an
  // InputGroup). It may add a recipe of its own for what that one does not draw, such as the gaps
  // between a Toolbar's Buttons; its recipe-drawn states are states one of the two draws.
  const composedDrawn = new Set()
  if (spec.composes) {
    if (!existsSync(path.join(root, recipeFile(spec.composes))))
      at(`composes "${spec.composes}", which has no recipe`)
    else {
      for (const rule of readJson(recipeFile(spec.composes)).rules)
        for (const state of asList(rule.when.state)) composedDrawn.add(state)
      const own = new Set(recipe?.rules.flatMap(rule => asList(rule.when.state)) ?? [])
      for (const [state, value] of Object.entries(states)) {
        if (value.drawn === 'recipe' && !composedDrawn.has(state) && !own.has(state))
          at(
            `state "${state}" is drawn by the recipe, but neither ${spec.composes}'s recipe nor its own draws it`
          )
        if (value.drawn !== 'recipe' && composedDrawn.has(state))
          at(
            `state "${state}" is drawn by ${spec.composes}'s recipe, so it is drawn "recipe", not "${value.drawn}"`
          )
      }
    }
  }

  if (recipe) {
    const cells = new Set(recipe.rules.flatMap(rule => asList(rule.when.state)))
    for (const [state, value] of Object.entries(states)) {
      if (value.drawn === 'recipe' && !cells.has(state) && !composedDrawn.has(state))
        at(`state "${state}" is drawn by the recipe, but no recipe rule is conditioned on it`)
      if (value.drawn !== 'recipe' && cells.has(state))
        at(`state "${state}" has recipe rules, so it is drawn "recipe", not "${value.drawn}"`)
    }
    for (const rule of recipe.rules)
      for (const state of [...asList(rule.when.state), ...asList(rule.when.except?.state)])
        if (!states[state]) at(`the recipe conditions on unknown state "${state}"`)

    // Precedence: where two state rules can hold together and set the same slot or property on the
    // same part, the one that takes effect last wins (lib/recipe.mjs: more conditions, then later
    // in the recipe); it must not be the weaker state's.
    const strength = state => precedence.length - precedence.indexOf(state)
    const implied = state => new Set([state, ...(states[state]?.implies ?? [])])
    const stateRules = effectiveOrder(recipe)
      .map(entry => ({ ...entry, states: asList(entry.rule.when.state) }))
      .filter(entry => entry.states.length)
    for (const [i, loser] of stateRules.entries())
      for (const winner of stateRules.slice(i + 1)) {
        if ((loser.rule.part ?? 'root') !== (winner.rule.part ?? 'root')) continue
        if (!axesOverlap(loser.rule, winner.rule)) continue
        const keys = rule => [
          ...Object.keys(rule.slots ?? {}),
          ...Object.keys(rule.properties ?? {}),
        ]
        const shared = keys(loser.rule).filter(key => keys(winner.rule).includes(key))
        if (!shared.length) continue
        for (const strong of loser.states)
          for (const weak of winner.states) {
            if (strong === weak || strength(strong) <= strength(weak)) continue
            // The winning rule holds in the stronger state too, so it wins there by its own condition.
            if (winner.states.includes(strong)) continue
            // The winning rule steps aside where it excludes the stronger state, or a state it implies.
            const excluded = asList(winner.rule.when.except?.state)
            if (excluded.some(state => implied(strong).has(state))) continue
            if (asList(loser.rule.when.except?.state).some(state => implied(weak).has(state)))
              continue
            at(
              `recipe rule ${winner.index} (${weak}) wins over rule ${loser.index} (${strong}) on ${shared.join(', ')}, though "${strong}" takes precedence`
            )
          }
      }
  }

  // Anatomy: every part the recipe or a binding draws has a role here.
  const parts = new Set(Object.keys(spec.anatomy))
  for (const rule of recipe?.rules ?? [])
    if (!parts.has(rule.part ?? 'root')) at(`recipe part "${rule.part}" has no role in anatomy`)
  for (const part of Object.keys(binding?.parts ?? {}))
    if (!parts.has(part)) at(`${bindingFile} binds part "${part}", which has no role in anatomy`)
  for (const [part, value] of Object.entries(spec.anatomy))
    for (const state of value.states ?? [])
      if (!states[state]) at(`part "${part}" appears in unknown state "${state}"`)

  // Behaviour and outcomes: every outcome is proved by a behaviour and a test that exists.
  const outcomes = spec.outcomes
  const proved = new Set()
  for (const [behavior, value] of Object.entries(spec.behavior)) {
    for (const state of value.states ?? [])
      if (!states[state]) at(`behavior "${behavior}" names unknown state "${state}"`)
    for (const outcome of value.outcomes) {
      if (!outcomes[outcome]) at(`behavior "${behavior}" names unknown outcome "${outcome}"`)
      proved.add(outcome)
    }
    // Transitions: the behaviour as a state machine, over the spec's own states and parts.
    for (const [i, transition] of (value.transitions ?? []).entries()) {
      const where = `behavior "${behavior}" transition ${i}`
      for (const state of [
        ...(transition.from ?? []),
        ...(transition.blockedBy ?? []),
        ...asList(transition.to),
      ])
        if (!states[state]) at(`${where} names unknown state "${state}"`)
      const named = [transition.on.part, transition.focus?.part].filter(Boolean)
      if (transition.on.press && transition.on.press !== 'outside') named.push(transition.on.press)
      for (const part of named)
        if (!spec.anatomy[part]) at(`${where} names part "${part}", which has no role in anatomy`)
      for (const state of transition.blockedBy ?? [])
        if ((transition.from ?? []).includes(state))
          at(`${where} both applies in and is blocked by "${state}"`)
    }
  }
  for (const [outcome, value] of Object.entries(outcomes)) {
    if (!proved.has(outcome)) at(`outcome "${outcome}" belongs to no behavior`)
    for (const test of value.tests) {
      const testPath = path.join(root, test.file)
      if (!existsSync(testPath)) {
        at(`outcome "${outcome}" names a missing test file ${test.file}`)
        continue
      }
      const text = readFileSync(testPath, 'utf8')
      const quoted = ['"', "'", '`'].map(q => `${q}${test.name}${q}`)
      const titled = quoted.some(title =>
        new RegExp(`\\b(?:it|test)\\(\\s*${escape(title)}`).test(text)
      )
      if (!titled)
        at(`outcome "${outcome}" names a test "${test.name}" that ${test.file} does not define`)
    }
  }

  // Motion: none means nothing animates; otherwise each entry's values are what the web draws.
  // A component whose motion a library draws (Toaster's, by Sonner) names that library's sheet.
  const [motionSheet, motionDrawnBy] = spec.motionDrawnBy
    ? [readFileSync(uiReactRequire.resolve(spec.motionDrawnBy), 'utf8'), spec.motionDrawnBy]
    : [sheet, drawnBy]
  const animates = motionSheet && /\b(?:transition|animation)\s*:\s*(?!none\b)/.test(motionSheet)
  if (spec.motion === 'none') {
    if (animates) at(`motion is "none", but ${motionDrawnBy} animates`)
  } else if (spec.motion === 'deferred') {
    if (motionSheet && !animates)
      at(`motion is "deferred", but ${motionDrawnBy} does not animate; say "none"`)
  } else {
    if (motionSheet && !animates) at(`has motion, but ${motionDrawnBy} does not animate`)
    for (const [entry, motion] of Object.entries(spec.motion)) {
      for (const state of motion.states)
        if (!states[state]) at(`motion "${entry}" starts on unknown state "${state}"`)
      const values = [motion.duration, motion.easing, motion.reducedMotion?.duration].filter(
        Boolean
      )
      for (const tree of values) {
        for (const token of tokenRefs(tree)) {
          if (tokens && !tokens.has(token))
            at(`motion "${entry}" reads ${token}, which is not a token`)
          const drawn = [token, ...(tokens?.get(token)?.aliasedBy ?? [])]
          if (motionSheet && !drawn.some(name => motionSheet.includes(`var(${name})`)))
            at(`motion "${entry}" reads ${token}, which ${motionDrawnBy} never draws with`)
        }
        if (!tokenRefs(tree).length && motionSheet && !motionSheet.includes(print(tree)))
          at(`motion "${entry}" value ${print(tree)} is not what ${motionDrawnBy} draws`)
      }
    }
  }

  return problems
}

const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** A token name without the `a63-` prefix and its type suffix, as the cross-renderer contracts write it. */
const contractTokenName = (tree, suffix) => {
  const [token] = tokenRefs(tree)
  if (!token) return tree.keyword ?? print(tree)
  const name = token.replace(/^--a63-/, '')
  return suffix && name.endsWith(`-${suffix}`) ? name.slice(0, -suffix.length - 1) : name
}

/**
 * The contract's `crossRenderer` block as the spec gives it. Keys only a renderer owns
 * (`foundationAxis`, `reactRenderer`, `platformAdaptations`, `stateTones`) are kept from `current`, and so is `motion` while the spec defers it.
 */
export function crossRendererProjection(name, current = {}, spec = readJson(specFile(name))) {
  const ofKind = kind => Object.keys(spec.outcomes).filter(id => spec.outcomes[id].kind === kind)
  const [main] = typeof spec.motion === 'string' ? [] : Object.entries(spec.motion)
  const projected = {
    foundationAxis: current.foundationAxis ?? 'states',
    reactRenderer: current.reactRenderer,
    intent: spec.intent,
    requiredStates:
      spec.requiredVariants ??
      Object.keys(spec.states.values).filter(state => spec.states.values[state].required),
    ...(current.stateTones && { stateTones: current.stateTones }),
    sharedOutcomes: ofKind('shared'),
    accessibilityOutcomes: ofKind('accessibility'),
  }
  if (spec.motion === 'deferred' && current.motion) projected.motion = current.motion
  if (main) {
    const [kind, motion] = main
    projected.motion = {
      kind,
      durationToken: contractTokenName(motion.duration, 'duration'),
      easing: contractTokenName(motion.easing),
      direction: motion.direction ?? 'none',
      reducedMotion: motion.reducedMotion === 'none' ? 'none' : 'static',
    }
  }
  if (current.platformAdaptations) projected.platformAdaptations = current.platformAdaptations
  return projected
}

/** Token names from the styles manifest, each with the tokens defined at :root as an alias of it. */
export function tokenIndex() {
  const manifest = readJson('packages/styles/generated/atom63.tokens.json')
  const index = new Map()
  for (const entry of manifest.entries) {
    if (!index.has(entry.cssVar)) index.set(entry.cssVar, { aliasedBy: [] })
  }
  // Only an alias that holds everywhere counts: one in a theme or design-language scope does not.
  for (const entry of manifest.entries.filter(e => e.scope === ':root' && !e.conditions))
    for (const alias of entry.aliases ?? [])
      if (index.has(alias) && !index.get(alias).aliasedBy.includes(entry.cssVar))
        index.get(alias).aliasedBy.push(entry.cssVar)
  return index
}

/** Every component's problems, and how many of the web components (ui-react's) have a spec. */
export function completenessProblems() {
  const tokens = tokenIndex()
  const check = validator()
  const names = specComponents()
  const problems = names.flatMap(name => componentProblems(name, { tokens, check }))
  const renderers = renderersProblems()
  problems.push(...(renderers.length ? renderers : conformanceProblems()))
  // Every component the web renders is held to a spec; its contract lives there too.
  const web = readdirSync(path.join(root, 'packages/ui-react/src/components'), {
    withFileTypes: true,
  })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
  for (const name of web)
    if (!names.includes(name))
      problems.push(`packages/ui-react/src/components/${name} has no spec in packages/design`)
  const contracts = web.length
  const deferred = names.filter(name => readJson(specFile(name)).motion === 'deferred').length
  return { problems, specs: names.length, contracts, deferred }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { problems, specs, contracts, deferred } = completenessProblems()
  if (problems.length) {
    console.error(`check:completeness:\n${problems.map(p => `  ${p}`).join('\n')}`)
    process.exit(1)
  }
  console.log(
    `check:completeness: ${specs} component specs (anatomy, states, behaviour, outcomes, motion) cover all ${contracts} components in ui-react's components directory and ${specs - contracts} elsewhere (media, theme, styles and other packages); ${deferred} of them defer their motion to Phase 5.`
  )
}
