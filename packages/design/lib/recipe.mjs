/**
 * The meaning of a recipe (schema/recipe.schema.json), without CSS: what a renderer that is not a
 * browser does with `components/<name>/recipe.json` (ADR 0010, Phase 3). The web prints the same
 * rules as CSS (scripts/recipes.mjs); a native renderer interprets them with these rules, and
 * `generated/<name>.cells.json` holds the values both must reach.
 *
 * A cell is one instance's conditions: a value for each axis the recipe declares (`axes`, such as
 * `{ variant, size }`) and `states`, the states that hold (`rest` when none does). A rule applies
 * to a part of a cell when:
 * - its `part` is that part (`root` when it names none);
 * - every axis it names lists the cell's value;
 * - it names no state, or the cell holds at least one of the states it names;
 * - the cell holds none of its `except` states;
 * - it names no viewport, or the cell is at least that wide: a cell's `viewports` lists the steps
 *   of policies/viewports.json its width reaches (none at the base, the narrowest);
 * - it names no container, or the cell's query container is at least that wide: a cell's
 *   `containers` lists the steps of policies/containers.json its container reaches (none at the
 *   base: no query container, or one narrower than every step).
 *
 * Where two rules set the same slot or property, the one with more conditions wins: each axis it
 * names counts one, and naming a state counts one (an `except`, a viewport and a container count
 * none, as a media or container query adds no weight to a selector). Between rules with as many conditions, the later one
 * wins. (The web prints each condition as one attribute or
 * pseudo-class, so its cascade orders them the same way.) A slot is read as
 * `{<component>.<slot>}`: its value on the same part, after every rule. A part other than the
 * root inherits the root's slot values as the root computed them, and computes only the slots it
 * sets itself; properties belong to their part alone.
 */
import { evaluate, Unevaluable } from './evaluate.mjs'

const asList = value => (value === undefined ? [] : Array.isArray(value) ? value : [value])

/** The keys of a rule's `when` that are not axes. */
const NOT_AXES = new Set(['state', 'except', 'viewport', 'container'])

/** The axes a rule names: every key of its `when` but `state`, `except`, `viewport` and `container`. */
export const axesOf = rule => Object.keys(rule.when).filter(key => !NOT_AXES.has(key))

/** Whether `rule` applies to `part` of `cell`. */
export function applies(rule, cell, part = 'root') {
  if ((rule.part ?? 'root') !== part) return false
  for (const axis of axesOf(rule)) {
    const values = asList(rule.when[axis])
    if (values.length && !values.includes(cell[axis])) return false
  }
  const states = asList(rule.when.state)
  if (states.length && !states.some(state => cell.states.includes(state))) return false
  if (rule.when.viewport && !(cell.viewports ?? []).includes(rule.when.viewport)) return false
  if (rule.when.container && !(cell.containers ?? []).includes(rule.when.container)) return false
  return !asList(rule.when.except?.state).some(state => cell.states.includes(state))
}

/** How many conditions a rule has: one per axis it names, and one if it names a state. */
export function weight(rule) {
  return (
    axesOf(rule).filter(axis => asList(rule.when[axis]).length).length + (rule.when.state ? 1 : 0)
  )
}

/** Whether rule `b` (at index `j`) wins over rule `a` (at index `i`) where both apply. */
export function wins(a, i, b, j) {
  const [wa, wb] = [weight(a), weight(b)]
  return wb > wa || (wb === wa && j > i)
}

/** The rules in the order they take effect: fewer conditions first, then recipe order. */
export function effectiveOrder(recipe) {
  return recipe.rules
    .map((rule, index) => ({ rule, index }))
    .sort((x, y) => weight(x.rule) - weight(y.rule) || x.index - y.index)
}

/** The slot and property trees `part` of `cell` declares itself, after every rule. */
export function declarations(recipe, cell, part = 'root') {
  const slots = {}
  const properties = {}
  for (const { rule } of effectiveOrder(recipe)) {
    if (!applies(rule, cell, part)) continue
    Object.assign(slots, rule.slots)
    Object.assign(properties, rule.properties)
  }
  return { slots, properties }
}

/**
 * The states that hold for a cell, from the ones asked for: each with the states it implies
 * (the component spec's `implies`), and `rest` alone when none is asked for.
 */
export function holding(states, spec) {
  const held = new Set()
  const add = state => {
    if (held.has(state)) return
    held.add(state)
    for (const implied of spec?.states?.values?.[state]?.implies ?? []) add(implied)
  }
  for (const state of states) add(state)
  if (held.size === 0) held.add('rest')
  return [...held]
}

/**
 * The values on `part` of `cell`: `{ slots, properties }`, each name → a value from
 * ./evaluate.mjs, or an `Unevaluable` error where a native renderer could not compute it. `token`
 * resolves a token's dotted path (`a63.surface.page`) or custom property (`--a63-density-scale`)
 * to a value, or undefined where the look does not set it; `inherited` is the root's slot values,
 * for any other part.
 */
export function values(recipe, cell, part, token, inherited = {}) {
  const prefix = `${recipe.component}.`
  const own = declarations(recipe, cell, part)
  const memo = new Map()
  const slot = (name, stack) => {
    if (memo.has(name)) return memo.get(name)
    let value
    if (name in own.slots) {
      if (stack.includes(name)) throw new Unevaluable(`a cycle through slot ${name}`)
      try {
        value = evaluate(own.slots[name], scope([...stack, name]))
      } catch (error) {
        if (!(error instanceof Unevaluable)) throw error
        value = error
      }
    } else if (name in inherited) value = inherited[name]
    else value = new Unevaluable(`slot ${name} is not set`)
    memo.set(name, value)
    return value
  }
  const required = (value, what) => {
    if (value instanceof Unevaluable) throw value
    if (value === undefined) throw new Unevaluable(`${what} is not set`)
    return value
  }
  const scope = stack => ({
    ref: reference =>
      reference.startsWith(prefix)
        ? required(slot(reference.slice(prefix.length), stack), `slot ${reference}`)
        : required(token(reference), reference),
    variable: name => token(name),
    self: () => {
      throw new Unevaluable('a recipe value has no token of its own to read')
    },
  })
  const slots = {}
  for (const name of new Set([...Object.keys(inherited), ...Object.keys(own.slots)]))
    slots[name] = slot(name, [])
  const properties = {}
  for (const [name, tree] of Object.entries(own.properties)) {
    try {
      properties[name] = evaluate(tree, scope([]))
    } catch (error) {
      if (!(error instanceof Unevaluable)) throw error
      properties[name] = error
    }
  }
  return { slots, properties }
}

/**
 * One cell of a generated `<name>.cells.json` in one look, in full: part → `slot:<name>` or
 * `property:<name>` → value. The file lists the base cell in full, a cell at rest as what differs
 * from the base, and a cell in a state as what differs from the same instance at rest.
 */
export function cellIn(table, id, look) {
  const rest = id.replace(/[^/]+$/, 'rest')
  const chain = [table.base]
  if (id !== table.base) {
    if (rest !== id && rest in table.cells && rest !== table.base) chain.push(rest)
    chain.push(id)
  }
  const index = table.looks.indexOf(look)
  if (index < 0) throw new Error(`${look} is not one of the table's looks`)
  const full = {}
  for (const link of chain)
    for (const [part, fields] of Object.entries(table.cells[link] ?? {})) {
      full[part] ??= {}
      for (const [key, value] of Object.entries(fields)) {
        if (value === null) delete full[part][key]
        else full[part][key] = Array.isArray(value) ? value[index] : value
      }
    }
  for (const part of Object.keys(full))
    for (const [key, value] of Object.entries(full[part]))
      if (value === null) delete full[part][key]
  return full
}
