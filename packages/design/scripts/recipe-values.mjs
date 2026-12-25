/**
 * The golden cells of a component's recipe (ADR 0010, Phase 3): what every renderer must draw for
 * a set of cells in every look, computed without CSS by the reference interpreter in
 * ../lib/recipe.mjs. `pnpm generate:design` writes `generated/<name>.cells.json`; the web checks
 * Chromium against it (`src/recipe-cells/<name>.browser.test.ts` in @atom63/styles), and a native renderer
 * (Rune) checks itself against the same file.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { aliasTarget } from '../../../apps/figma-plugin/src/dtcg.mjs'
import { evaluate, format, Unevaluable } from '../lib/evaluate.mjs'
import { holding, values } from '../lib/recipe.mjs'
import { lookWinners, tokenResolver } from './derivation-values.mjs'
import {
  axisDefault,
  axisValues,
  containerSteps,
  contractLists,
  specContract,
  viewportSteps,
} from './recipes.mjs'

const designDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const readJson = file => JSON.parse(readFileSync(path.join(designDir, file), 'utf8'))
const root = path.resolve(designDir, '../..')

/** The components with golden cells: every component with a recipe. */
export const cellComponents = readdirSync(path.join(designDir, 'components'), {
  withFileTypes: true,
})
  .filter(
    e => e.isDirectory() && existsSync(path.join(designDir, 'components', e.name, 'recipe.json'))
  )
  .map(e => e.name)
  .sort()

export const cellsOutput = name => `packages/design/generated/${name}.cells.json`

/**
 * The cells. The default instance at rest comes first. The recipe's first axis is its primary one: each of its values at rest and in each
 * of the component's own states, the others at their defaults. Each value of every other axis at
 * rest; where the recipe's rules name that value together with primary values, on each of those
 * in every state instead. A component with no axes is drawn at rest and in each own state. Cell
 * ids read the axis values in the recipe's order (`-` for an optional axis left unset), then the
 * states: `primary/…/state+state`. Where a rule names a viewport step, every cell comes again at
 * that width, its id ending `@<step>`; where one names a container step, every cell comes again in a
 * query container that wide, its id ending `@cq-<step>`.
 */
export function cellsOf(name) {
  const contract = specContract(name)
  const spec = readJson(`components/${name}/component.json`)
  const recipe = readJson(`components/${name}/recipe.json`)
  const { contract: defaults } = contract
  const lists = contractLists(name)
  const [primary, ...others] = recipe.axes
  const base = Object.fromEntries(
    recipe.axes.map(axis => [axis, axisDefault(recipe, defaults, axis)])
  )
  const states = spec.states.precedence.filter(state => state !== 'rest').reverse()
  const ownStates = states.filter(state => !spec.states.values[state].external)
  const cells = new Map()
  const add = (axes, asked) => {
    const cell = { ...base, ...axes, states: holding(asked, spec) }
    // An axis value the root also carries as a system environment (compact density).
    const environment = Object.assign(
      {},
      ...Object.entries(recipe.axisEnvironments ?? {}).map(([axis, values]) => values[cell[axis]])
    )
    if (Object.keys(environment).length) cell.environment = environment
    const id = [
      ...recipe.axes.map(axis => cell[axis] ?? '-'),
      [...cell.states].sort().join('+'),
    ].join('/')
    cells.set(id, cell)
  }
  add({}, []) // The default instance at rest comes first: the base the others are told against.
  for (const value of primary ? axisValues(lists, primary, recipe) : [undefined]) {
    const axes = primary ? { [primary]: value } : {}
    add(axes, [])
    for (const state of ownStates) add(axes, [state])
  }
  const named = (rule, axis) => [].concat(rule.when[axis] ?? [])
  for (const axis of others)
    for (const value of axisValues(lists, axis, recipe)) {
      const primaries = new Set(
        recipe.rules
          .filter(rule => value !== base[axis] && named(rule, axis).includes(value))
          .flatMap(rule => named(rule, primary))
      )
      // On the default primary value too where a rule names the value alone (a done Steps
      // segment, while only the labelled connector names the variant).
      const alone = recipe.rules.some(
        rule => named(rule, axis).includes(value) && named(rule, primary).length === 0
      )
      if (primaries.size === 0 || alone) add({ [axis]: value }, [])
      // A rule that names the value with a state but no primary value (DestinationLink's muted
      // hover) draws it on the default primary in each state.
      const stated = recipe.rules.some(
        rule =>
          value !== base[axis] &&
          named(rule, axis).includes(value) &&
          named(rule, primary).length === 0 &&
          rule.when.state !== undefined
      )
      if (stated) for (const state of states) add({ [axis]: value }, [state])
      for (const p of primaries) {
        add({ [primary]: p, [axis]: value }, [])
        for (const state of states) add({ [primary]: p, [axis]: value }, [state])
      }
    }
  // Every cell again at each viewport step a rule names or the recipe lists (a step only its
  // tokens change at), the steps up to it holding: `primary/…/state@md`.
  const wide = new Set([
    ...recipe.rules.map(rule => rule.when.viewport).filter(Boolean),
    ...(recipe.viewports ?? []),
  ])
  const steps = viewportSteps.map(step => step.id)
  for (const step of steps.filter(id => wide.has(id))) {
    const viewports = steps.slice(0, steps.indexOf(step) + 1)
    for (const [id, cell] of [...cells].filter(([id]) => !id.includes('@')))
      cells.set(`${id}@${step}`, { ...cell, viewports })
  }
  // Every base cell again in a query container at each container step a rule names, the steps
  // up to it holding: `primary/…/state@cq-md`. A container query changes no token, so these
  // cells read the tokens of the base.
  const roomy = new Set(recipe.rules.map(rule => rule.when.container).filter(Boolean))
  const sizes = containerSteps.map(step => step.id)
  for (const step of sizes.filter(id => roomy.has(id))) {
    const containers = sizes.slice(0, sizes.indexOf(step) + 1)
    for (const [id, cell] of [...cells].filter(([id]) => !id.includes('@')))
      cells.set(`${id}@cq-${step}`, { ...cell, containers })
  }
  return cells
}

/**
 * The custom properties a hand-written stylesheet of @atom63/styles (`*.native.css`) declares.
 * The design dataset does not hold them, so where a look's tokens leave one unset, a recipe's
 * `var(--x, fallback)` cannot know whether the fallback or that stylesheet draws.
 */
function nativeProperties() {
  const names = new Set()
  const walk = dir => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(file)
      else if (entry.name.endsWith('.native.css'))
        for (const [, name] of readFileSync(file, 'utf8').matchAll(/(--a63-[\w-]+)\s*:/g))
          names.add(name)
    }
  }
  walk(path.join(root, 'packages/styles/src'))
  return names
}

/**
 * The looks the cells are computed in: every theme with the first brand, in both modes. The
 * brands only change token values, which generated/derivations.json already holds for every look.
 */
export function cellLooks() {
  const all = lookWinners()
  const brand = all[0].id.split('/')[1]
  return all.filter(look => look.id.split('/')[1] === brand)
}

/**
 * The table: `looks`, `tokens` (each token the recipe reads directly, by custom property → its
 * value, as for a cell field), `base` (the id of the default cell at rest), `cells` (id → part →
 * `slot:<name>` or `property:<name>` → a value, one string when every look agrees and an array in
 * look order otherwise; a cell at rest lists only what differs from the base, and a cell in a
 * state only what differs from the same instance at rest) and `unevaluable`
 * (`<part> slot:<name>` → why a native renderer cannot compute it yet). A part other than the
 * root lists only what it declares itself; it inherits the rest.
 */
export function cellTable(name, all = cellLooks()) {
  const recipe = readJson(`components/${name}/recipe.json`)
  const parts = [...new Set(recipe.rules.map(rule => rule.part ?? 'root'))]
  const cells = cellsOf(name)
  const nativeOnly = nativeProperties()
  // A cell at a viewport step reads the tokens as they are at that width (the type scale grows),
  // and a cell whose root carries a system environment (compact density) as they are in it.
  const keyOf = (viewports = [], environment = {}) =>
    `${viewports.join(' ')}|${JSON.stringify(environment)}`
  const looksAt = new Map([[keyOf(), all]])
  const atViewports = (viewports = [], environment = {}) => {
    const key = keyOf(viewports, environment)
    if (!looksAt.has(key)) {
      const media = viewportSteps.filter(step => viewports.includes(step.id)).map(s => s.media)
      const ids = all.map(look => look.id)
      looksAt.set(
        key,
        lookWinners(media, environment).filter(look => ids.includes(look.id))
      )
    }
    return looksAt.get(key)
  }
  const resolversOf = looks =>
    looks.map(look => {
      const resolve = tokenResolver(look.winners)
      const token = reference => {
        if (!reference.startsWith('--')) return resolve(aliasTarget(reference))
        // A custom property a caller may set (`aliases`): its default, read in the same look.
        if (recipe.aliases?.[reference])
          return evaluate(recipe.aliases[reference], {
            ref: path => {
              const value = token(path)
              if (value === undefined) throw new Unevaluable(`${path} is not set`)
              return value
            },
            variable: token,
            self: () => {
              throw new Unevaluable('an alias has no token of its own to read')
            },
          })
        const value = resolve(reference.slice(2))
        // Unset in the dataset but set by hand-written CSS: its fallback is not what draws.
        if (value === undefined && nativeOnly.has(reference))
          throw new Unevaluable(`${reference} is set only in native CSS`)
        return value
      }
      return token
    })
  const resolvers = new Map()
  const tokensAt = (viewports = [], environment = {}) => {
    const key = keyOf(viewports, environment)
    if (!resolvers.has(key)) resolvers.set(key, resolversOf(atViewports(viewports, environment)))
    return resolvers.get(key)
  }
  const tokensOf = tokensAt()
  const unevaluable = {}
  const table = {}
  for (const [id, cell] of cells) {
    // A part drawn in a portal, outside the root, is outside the environment the root carries.
    const outside = tokensAt(cell.viewports)
    const perLook = tokensAt(cell.viewports, cell.environment).map((token, look) => {
      const rootValues = values(recipe, cell, 'root', token)
      const byPart = { root: rootValues }
      for (const part of parts.filter(p => p !== 'root')) {
        const portalled = (recipe.portalParts ?? []).includes(part)
        const own = values(recipe, cell, part, portalled ? outside[look] : token, rootValues.slots)
        const declared = new Set(
          recipe.rules
            .filter(r => (r.part ?? 'root') === part)
            .flatMap(r => Object.keys(r.slots ?? {}))
        )
        byPart[part] = {
          slots: Object.fromEntries(
            Object.entries(own.slots).filter(([slot]) => declared.has(slot))
          ),
          properties: own.properties,
        }
      }
      return byPart
    })
    const entry = {}
    for (const part of parts) {
      const keys = new Set()
      for (const look of perLook) {
        for (const slot of Object.keys(look[part].slots)) keys.add(`slot:${slot}`)
        for (const property of Object.keys(look[part].properties)) keys.add(`property:${property}`)
      }
      const partEntry = {}
      for (const key of [...keys].sort()) {
        const [kind, field] = key.split(/:(.*)/s)
        const results = perLook.map(
          look => look[part][kind === 'slot' ? 'slots' : 'properties'][field]
        )
        const failed = results.find(result => result instanceof Unevaluable)
        if (failed) {
          unevaluable[`${part} ${key}`] ??= failed.message
          continue
        }
        // CSS draws a corner below zero (a square surface less its inset) as square.
        const drawn = value =>
          key.endsWith('-radius') && kind === 'property' && value.startsWith('-') ? '0px' : value
        const formatted = results.map(result =>
          result === undefined ? null : drawn(format(result))
        )
        partEntry[key] = formatted.every(v => v === formatted[0]) ? formatted[0] : formatted
      }
      if (Object.keys(partEntry).length) entry[part] = partEntry
    }
    table[id] = entry
  }
  // The first cell is the default instance at rest, in full. A cell at rest lists only what differs
  // from it, and a cell in a state only what differs from the same instance at rest (null where
  // that one sets something this one does not).
  const [baseId] = cells.keys()
  const full = { ...table }
  const parentOf = id => {
    const rest = id.replace(/[^/]+$/, 'rest')
    return rest !== id && rest in full ? rest : baseId
  }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  for (const id of [...cells.keys()].slice(1)) {
    const parent = full[parentOf(id)]
    const diff = {}
    for (const part of new Set([...Object.keys(parent), ...Object.keys(full[id])])) {
      const mine = full[id][part] ?? {}
      const theirs = parent[part] ?? {}
      const fields = {}
      for (const key of new Set([...Object.keys(theirs), ...Object.keys(mine)]))
        if (!same(mine[key], theirs[key])) fields[key] = key in mine ? mine[key] : null
      if (Object.keys(fields).length) diff[part] = Object.fromEntries(Object.entries(fields).sort())
    }
    table[id] = diff
  }
  // The tokens the recipe reads directly, in each look, so a renderer without the token cascade
  // can evaluate the recipe's trees itself and reach the cells above.
  const read = new Set()
  const walk = tree => {
    if (!tree || typeof tree !== 'object') return
    if (typeof tree.ref === 'string' && !tree.ref.startsWith(`${name}.`))
      read.add(`--${aliasTarget(tree.ref)}`)
    if (typeof tree.var === 'string') read.add(tree.var)
    for (const value of Object.values(tree)) walk(value)
  }
  for (const rule of recipe.rules) walk({ ...rule.slots, ...rule.properties })
  const tokenValues = (resolvers, token) => {
    const results = resolvers.map(resolve => {
      try {
        const value = resolve(token)
        return value === undefined ? null : format(value)
      } catch (error) {
        if (!(error instanceof Unevaluable)) throw error
        return { error: error.message }
      }
    })
    const failed = results.find(result => result && typeof result === 'object')
    if (failed) return { error: failed.error }
    return { value: results.every(v => v === results[0]) ? results[0] : results }
  }
  const tokens = {}
  for (const token of [...read].sort()) {
    const { value, error } = tokenValues(tokensOf, token)
    if (error !== undefined) {
      unevaluable[`token ${token}`] ??= error
      continue
    }
    tokens[token] = value
  }
  // The same tokens at each viewport step a cell is drawn at (`…@md`), where they differ from the
  // base width (the type scale grows): a renderer reads these over `tokens` for those cells.
  const viewports = {}
  for (const step of new Set(
    [...cells.values()].map(cell => cell.viewports?.at(-1)).filter(Boolean)
  )) {
    const at = tokensAt([...cells.values()].find(cell => cell.viewports?.at(-1) === step).viewports)
    const changed = {}
    for (const token of Object.keys(tokens)) {
      const { value, error } = tokenValues(at, token)
      if (error !== undefined) unevaluable[`token ${token}@${step}`] ??= error
      else if (JSON.stringify(value) !== JSON.stringify(tokens[token])) changed[token] = value
    }
    if (Object.keys(changed).length) viewports[step] = changed
  }
  // The same tokens in each environment an axis value sets on the root (`density=compact`),
  // where they differ from the base: a renderer reads these over `tokens` for those cells.
  const environments = {}
  for (const [axis, values] of Object.entries(recipe.axisEnvironments ?? {}))
    for (const [value, environment] of Object.entries(values)) {
      const at = tokensAt([], environment)
      const changed = {}
      for (const token of Object.keys(tokens)) {
        const { value: inIt, error } = tokenValues(at, token)
        if (error !== undefined) unevaluable[`token ${token}@${axis}=${value}`] ??= error
        else if (JSON.stringify(inIt) !== JSON.stringify(tokens[token])) changed[token] = inIt
      }
      environments[`${axis}=${value}`] = { attributes: environment, tokens: changed }
    }
  return {
    looks: all.map(look => look.id),
    tokens,
    ...(Object.keys(viewports).length ? { viewports } : {}),
    ...(Object.keys(environments).length ? { environments } : {}),
    base: baseId,
    cells: table,
    unevaluable: Object.fromEntries(Object.entries(unevaluable).sort()),
  }
}

/** The table as the committed file: one cell per block, one value per line. */
export function renderCellTable(name, table) {
  const line = (indent, [key, value]) => `${indent}${JSON.stringify(key)}: ${JSON.stringify(value)}`
  const cells = Object.entries(table.cells)
    .map(([id, parts]) => {
      const body = Object.entries(parts)
        .map(
          ([part, fields]) =>
            `      ${JSON.stringify(part)}: {\n${Object.entries(fields)
              .map(field => line('        ', field))
              .join(',\n')}\n      }`
        )
        .join(',\n')
      return body ? `    ${JSON.stringify(id)}: {\n${body}\n    }` : `    ${JSON.stringify(id)}: {}`
    })
    .join(',\n')
  return `{
  "$comment": "GENERATED by \`pnpm generate:design\` from packages/design/components/${name}/recipe.json through the reference interpreter (lib/recipe.mjs, scripts/recipe-values.mjs). Never edit by hand; \`pnpm check:generated\` fails when it differs.",
  "looks": ${JSON.stringify(table.looks)},
  "tokens": {
${Object.entries(table.tokens)
  .map(entry => line('    ', entry))
  .join(',\n')}
  },
${
  table.viewports
    ? `  "viewports": {
${Object.entries(table.viewports)
  .map(
    ([step, tokens]) =>
      `    ${JSON.stringify(step)}: {\n${Object.entries(tokens)
        .map(entry => line('      ', entry))
        .join(',\n')}\n    }`
  )
  .join(',\n')}
  },
`
    : ''
}${
    table.environments
      ? `  "environments": {
${Object.entries(table.environments)
  .map(
    ([key, { attributes, tokens }]) =>
      `    ${JSON.stringify(key)}: {\n      "attributes": ${JSON.stringify(attributes)},\n      "tokens": {${
        Object.keys(tokens).length
          ? `\n${Object.entries(tokens)
              .map(entry => line('        ', entry))
              .join(',\n')}\n      }`
          : '}'
      }\n    }`
  )
  .join(',\n')}
  },
`
      : ''
  }  "base": ${JSON.stringify(table.base)},
  "cells": {
${cells}
  },
  "unevaluable": {
${Object.entries(table.unevaluable)
  .map(entry => line('    ', entry))
  .join(',\n')}
  }
}
`
}
