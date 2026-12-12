/**
 * Which Figma variable a review-sheet value is bound to (see src/sheets.mjs). The golden cells
 * hold values only; the recipe says where each value came from. A cell field whose recipe value is
 * one token read bare (`{ var: '--a63-border-subtle' }` or `{ ref: 'a63.border.subtle' }`, directly or through the component's own
 * slots) comes from that token, and the sheet binds the paint, radius, padding or gap drawn from
 * it to the token's variable. A value the recipe computes (a mix, a calc, a fallback, a gradient
 * or a shadow) stays a literal, named on its layer. The Figma side checks every binding against
 * the literal in the board's own look before it keeps it.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { cellsOf } from '../../../packages/design/scripts/recipe-values.mjs'
import { aliasTarget } from './dtcg.mjs'
import { buildSpec } from './spec.mjs'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')

export const recipeOf = name =>
  JSON.parse(
    readFileSync(path.join(repo, `packages/design/components/${name}/recipe.json`), 'utf8')
  )

/**
 * The token a field of `part` of `cell` reads bare, as a custom property name (`--a63-…`), or
 * undefined. `key` is a cell field: `slot:<name>` or `property:<name>`.
 */
export function tokenOf(recipe, cell, part, key) {
  const prefix = `${recipe.component}.`
  const own = part => {
    const slots = {}
    const properties = {}
    const rules = recipe.rules
      .map((rule, index) => ({ rule, index }))
      .filter(({ rule }) => applies(rule, cell, part))
      .sort((x, y) => weight(x.rule) - weight(y.rule) || x.index - y.index)
    for (const { rule } of rules) {
      Object.assign(slots, rule.slots)
      Object.assign(properties, rule.properties)
    }
    return { slots, properties }
  }
  const mine = own(part)
  const root = part === 'root' ? mine : own('root')
  const follow = (tree, seen) => {
    if (!tree || typeof tree !== 'object') return undefined
    if (typeof tree.var === 'string' && tree.fallback === undefined) return tree.var
    if (typeof tree.ref === 'string' && !tree.ref.startsWith(prefix))
      return `--${aliasTarget(tree.ref)}`
    if (typeof tree.ref === 'string' && tree.ref.startsWith(prefix)) {
      const slot = tree.ref.slice(prefix.length)
      if (seen.has(slot)) return undefined
      const next = new Set(seen).add(slot)
      if (slot in mine.slots) return follow(mine.slots[slot], next)
      if (part !== 'root' && slot in root.slots) return follow(root.slots[slot], next)
    }
    return undefined
  }
  const [kind, name] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)]
  if (kind === 'slot') {
    if (name in mine.slots) return follow(mine.slots[name], new Set([name]))
    if (part !== 'root' && name in root.slots) return follow(root.slots[name], new Set([name]))
    return undefined
  }
  return follow(mine.properties[name], new Set())
}

// The rule matching of packages/design/lib/recipe.mjs, kept local so the walk above sees trees.
const asList = value => (value === undefined ? [] : Array.isArray(value) ? value : [value])
const axesOf = rule => Object.keys(rule.when).filter(key => key !== 'state' && key !== 'except')
function applies(rule, cell, part) {
  if ((rule.part ?? 'root') !== part) return false
  for (const axis of axesOf(rule)) {
    const values = asList(rule.when[axis])
    if (values.length && !values.includes(cell[axis])) return false
  }
  const states = asList(rule.when.state)
  if (states.length && !states.some(state => cell.states.includes(state))) return false
  return !asList(rule.when.except?.state).some(state => cell.states.includes(state))
}
const weight = rule =>
  axesOf(rule).filter(axis => asList(rule.when[axis]).length).length + (rule.when.state ? 1 : 0)

let variables
/**
 * Custom property (without `--`) → `<collection>/<variable name>` for every public variable the
 * token sync writes (the look steps are not bound: they are the variables' own machinery).
 */
export function variableIndex() {
  if (variables) return variables
  variables = new Map()
  for (const collection of buildSpec().collections)
    for (const variable of collection.variables)
      if (!variable.name.startsWith('look/'))
        variables.set(variable.css, `${collection.name}/${variable.name}`)
  return variables
}

/**
 * For each cell id of a component's table: part → field → the variable it binds to, for the
 * fields that read one token bare and whose token the sync writes.
 */
export function cellTokens(name, table = name) {
  const recipe = recipeOf(table)
  const cells = cellsOf(table)
  const index = variableIndex()
  const out = {}
  for (const [id, cell] of cells) {
    const parts = new Set(['root', ...recipe.rules.map(rule => rule.part ?? 'root')])
    const fields = {}
    for (const part of parts) {
      const keys = new Set()
      for (const rule of recipe.rules) {
        if (
          (rule.part ?? 'root') !== part &&
          !(part !== 'root' && (rule.part ?? 'root') === 'root')
        )
          continue
        for (const slot of Object.keys(rule.slots ?? {})) keys.add(`slot:${slot}`)
        if ((rule.part ?? 'root') === part)
          for (const property of Object.keys(rule.properties ?? {}))
            keys.add(`property:${property}`)
      }
      for (const key of keys) {
        const token = tokenOf(recipe, cell, part, key)
        const variable = token && index.get(token.replace(/^--/, ''))
        if (variable) (fields[part] ??= {})[key] = variable
      }
    }
    out[id] = fields
  }
  return out
}

const px = value => {
  const m = /^(-?[\d.]+)px$/.exec(String(value ?? '').trim())
  return m ? Number(m[1]) : undefined
}
const same = (a, b) => a.length >= 4 && [0, 1, 2, 3].every(i => Math.abs(a[i] - b[i]) < 0.0005)

// Which fields a drawn property may come from, where two tokens share its value.
const ROLES = {
  fill: /background|fill|surface|track|tint|indicator|thumb|bg/,
  stroke: /border|stroke|ring|divider|outline/,
  text: /(^|:|-)color$|foreground|text|fg|label/,
  r: /radius/,
  px: /padding-inline|padding$|pad|inset/,
  gap: /gap/,
  sw: /border-width/,
}

/**
 * Marks the values of a drawn tile that one bound token gave it: a colour array gains the
 * variable as its fifth element; a box gains `bind`, its radius, inline padding, gap or border
 * width → variable. `cell` is the cell's values in the board's look (part → field → value) and
 * `fields` the variables its fields read (cellTokens). Where two fields of the cell hold the
 * drawn value through different tokens and its role does not tell them apart, it stays literal.
 */
export function bindTile(box, cell, fields = {}, rgba) {
  const colors = []
  const numbers = []
  for (const [part, keys] of Object.entries(fields))
    for (const [key, variable] of Object.entries(keys)) {
      const value = cell[part]?.[key]
      if (value === undefined) continue
      const color = rgba(value)
      if (color) colors.push({ key, variable, color })
      const n = px(value)
      if (n !== undefined) numbers.push({ key, variable, n })
    }
  // Where a literal came from: the cell fields that hold it (a computed slot, a mix, a gradient).
  const holders = test => {
    const out = []
    for (const [part, keys] of Object.entries(cell))
      for (const [key, value] of Object.entries(keys))
        if (test(value)) out.push(part === 'root' ? key : `${part} ${key}`)
    return out.length ? out.slice(0, 2).join(', ') : 'drawn by the sheet'
  }
  const pick = (found, role) => {
    const names = [...new Set(found.map(f => f.variable))]
    if (names.length === 1) return names[0]
    const narrowed = [...new Set(found.filter(f => ROLES[role].test(f.key)).map(f => f.variable))]
    return narrowed.length === 1 ? narrowed[0] : undefined
  }
  const visit = node => {
    const lit = []
    const color = (c, role, what) => {
      if (!c) return c
      const variable = pick(
        colors.filter(f => same(f.color, c)),
        role
      )
      if (variable) return [...c.slice(0, 4), variable]
      lit.push(
        `${what} ← ${holders(v => {
          const x = rgba(v)
          return x && same(x, c)
        })}`
      )
      return c
    }
    const number = (n, role) =>
      n === undefined
        ? undefined
        : pick(
            numbers.filter(f => f.n === n && ROLES[role].test(f.key)),
            role
          )
    if (node.shape === 'text') node.f = color(node.f, 'text', 'text')
    else if (node.shape === 'icon') node.s = color(node.s, 'text', 'icon')
    else if (node.shape === 'spinner') node.f = color(node.f, 'text', 'spinner')
    else {
      node.f = color(node.f, 'fill', 'fill')
      node.s = color(node.s, 'stroke', 'stroke')
      if (node.ring) node.ring = { ...node.ring, c: color(node.ring.c, 'stroke', 'ring') }
      if (node.g?.length) lit.push(`gradient ← ${holders(v => /gradient\(/.test(String(v)))}`)
      const bind = {}
      if (!node.rr) bind.r = number(node.r, 'r')
      bind.px = number(node.px, 'px')
      if (node.pt === undefined && node.pb === undefined) bind.py = number(node.py, 'px')
      bind.gap = number(node.gap, 'gap')
      if (!node.sb) bind.sw = number(node.sw, 'sw')
      for (const k of Object.keys(bind)) if (!bind[k]) delete bind[k]
      if (Object.keys(bind).length) node.bind = bind
    }
    if (lit.length) node.lit = lit.join('; ')
    for (const child of node.k ?? []) visit(child)
  }
  visit(box)
  return box
}
