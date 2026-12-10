/**
 * The golden cells of a component's recipe (ADR 0010, Phase 3): what every renderer must draw for
 * a set of cells in every look, computed without CSS by the reference interpreter in
 * ../lib/recipe.mjs. `pnpm generate:design` writes `generated/<name>.cells.json`; the web checks
 * Chromium against it (`recipe-cells.browser.test.ts` in @atom63/styles), and a native renderer
 * (Rune) checks itself against the same file.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { aliasTarget } from '../../../apps/figma-plugin/src/dtcg.mjs'
import { format, Unevaluable } from '../lib/evaluate.mjs'
import { holding, values } from '../lib/recipe.mjs'
import { lookWinners, tokenResolver } from './derivation-values.mjs'

const designDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const readJson = file => JSON.parse(readFileSync(path.join(designDir, file), 'utf8'))
const root = path.resolve(designDir, '../..')

/** The components with golden cells. */
export const cellComponents = ['button']

export const cellsOutput = name => `packages/design/generated/${name}.cells.json`

/**
 * The cells: every variant in every state at the default size, shape and tone; every size, and
 * the round shape, at rest; and every state of each other tone. Cell ids read
 * `variant/size/shape/tone/state+state`.
 */
export function cellsOf(name) {
  const contract = JSON.parse(
    readFileSync(
      path.join(root, `packages/ui-foundation/contracts/components/${name}.json`),
      'utf8'
    )
  )
  const spec = readJson(`components/${name}/component.json`)
  const { lists, contract: defaults } = contract
  const base = {
    variant: defaults.defaultVariant,
    size: defaults.defaultSize,
    shape: defaults.defaultShape,
    tone: defaults.defaultTone,
  }
  const states = spec.states.precedence.filter(state => state !== 'rest').reverse()
  const ownStates = states.filter(state => !spec.states.values[state].external)
  const cells = new Map()
  const add = (axes, asked) => {
    const cell = { ...base, ...axes, states: holding(asked, spec) }
    const id = `${cell.variant}/${cell.size}/${cell.shape}/${cell.tone}/${[...cell.states].sort().join('+')}`
    cells.set(id, cell)
  }
  for (const variant of lists.variants) {
    add({ variant }, [])
    for (const state of ownStates) add({ variant }, [state])
  }
  for (const size of lists.sizes) add({ size }, [])
  for (const shape of lists.shapes) add({ shape }, [])
  // Each other tone in every state, on the variants its recipe rules name.
  const recipe = readJson(`components/${name}/recipe.json`)
  for (const tone of lists.tones.filter(t => t !== base.tone)) {
    const variants = new Set(
      recipe.rules
        .filter(rule => [].concat(rule.when.tone ?? []).includes(tone))
        .flatMap(rule => [].concat(rule.when.variant ?? []))
    )
    for (const variant of variants) {
      add({ variant, tone }, [])
      for (const state of states) add({ variant, tone }, [state])
    }
  }
  return cells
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
  const tokensOf = all.map(look => {
    const resolve = tokenResolver(look.winners)
    return reference =>
      reference.startsWith('--') ? resolve(reference.slice(2)) : resolve(aliasTarget(reference))
  })
  const unevaluable = {}
  const table = {}
  for (const [id, cell] of cells) {
    const perLook = tokensOf.map(token => {
      const rootValues = values(recipe, cell, 'root', token)
      const byPart = { root: rootValues }
      for (const part of parts.filter(p => p !== 'root')) {
        const own = values(recipe, cell, part, token, rootValues.slots)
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
        const formatted = results.map(result => (result === undefined ? null : format(result)))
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
  const tokens = {}
  for (const token of [...read].sort()) {
    const results = tokensOf.map(resolve => {
      try {
        const value = resolve(token)
        return value === undefined ? null : format(value)
      } catch (error) {
        if (!(error instanceof Unevaluable)) throw error
        return { error: error.message }
      }
    })
    const failed = results.find(result => result && typeof result === 'object')
    if (failed) {
      unevaluable[`token ${token}`] ??= failed.error
      continue
    }
    tokens[token] = results.every(v => v === results[0]) ? results[0] : results
  }
  return {
    looks: all.map(look => look.id),
    tokens,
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
  "base": ${JSON.stringify(table.base)},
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
