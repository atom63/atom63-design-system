/**
 * Evaluates every derivation tree for every look (ADR 0010, Phase 2, decision 3): theme ×
 * brand × mode. The values are generated into `generated/derivations.json` and checked like
 * any other output; a renderer that cannot run the expressions itself reads them from there,
 * and `derivations.browser.test.ts` in @atom63/styles checks them against what Chromium
 * computes from the generated CSS.
 *
 * Which declaration holds a token in a look is decided by the root-element cascade the Figma
 * adapter already runs over the DTCG sources (apps/figma-plugin/src). Values themselves never
 * go through CSS text: a tree is evaluated by ../lib/evaluate.mjs, a plain value is read from
 * its DTCG `$value`, an alias follows its target.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { rulesOf, aliasTarget } from '../../../apps/figma-plugin/src/dtcg.mjs'
import { createCascade, rootState } from '../../../apps/figma-plugin/src/css.mjs'
import { LAYER_ORDER } from '../../../apps/figma-plugin/src/dtcg.mjs'
import { readTokenSources } from './token-sources.mjs'
import { evaluate, format, literal, Unevaluable } from '../lib/evaluate.mjs'

const stylesSrc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../styles/src')

/** The looks the table holds, in order: `theme/brand/mode`, with the root-element state of each. */
export function looks() {
  const brandRamp = JSON.parse(
    readFileSync(path.join(stylesSrc, 'tokens/brand-ramp.resolver.json'), 'utf8')
  )
  // `auto` follows the operating system's accent; it has no value of its own.
  const brands = Object.keys(brandRamp.modifiers.brand.contexts).filter(b => b !== 'auto')
  const themes = [
    'default',
    ...readTokenSources()
      .map(([source]) => /^themes\/(.+)\.resolver\.json$/.exec(source))
      .filter(Boolean)
      .map(m => m[1]),
  ]
  const list = []
  for (const theme of themes)
    for (const brand of brands)
      for (const mode of ['light', 'dark']) {
        const attrs = { 'data-a63-brand': brand, 'data-a63-mode': mode }
        if (theme !== 'default') attrs['data-a63-theme'] = theme
        list.push({
          id: `${theme}/${brand}/${mode}`,
          state: { classes: [mode], attrs },
        })
      }
  return list
}

/**
 * A function that evaluates any token a look sets, from the cascade's winners for that look:
 * a derivation through its tree, an alias through its target, a literal as itself. It returns
 * undefined for a token the look does not set, and throws `Unevaluable` where a native renderer
 * could not compute the value either.
 */
export function tokenResolver(winners) {
  const memo = new Map()
  const resolve = (name, stack = []) => {
    if (memo.has(name)) return memo.get(name)
    if (stack.includes(name)) throw new Unevaluable(`a cycle through --${name}`)
    const winner = winners.get(name)
    if (!winner || winner.value.trim() === 'initial') return undefined
    const meta = winner.meta
    if (!meta) throw new Unevaluable(`--${name} has no DTCG source`)
    const next = [...stack, name]
    const required = target => {
      const value = resolve(target, next)
      if (value === undefined) throw new Unevaluable(`--${target} is not set`)
      return value
    }
    const plain = () => (meta.alias ? required(meta.alias) : literal(meta.type, meta.value))
    const value =
      meta.tree === undefined
        ? plain()
        : evaluate(meta.tree, {
            ref: reference => required(aliasTarget(reference)),
            variable: variable => resolve(variable.replace(/^--/, ''), next),
            self: plain,
          })
    memo.set(name, value)
    return value
  }
  return resolve
}

/** The cascade's winners for every look, in `looks()` order. */
export function lookWinners() {
  const rules = readTokenSources().flatMap(([source, document]) => rulesOf(source, document))
  const cascade = createCascade(rules, LAYER_ORDER)
  return looks().map(look => ({ id: look.id, winners: cascade(rootState(look.state)) }))
}

/** The tokens a look holds as derivations, and a function that evaluates any token in it. */
function evaluateLook(winners) {
  const derived = [...winners]
    .filter(([, w]) => w.meta && w.meta.tree !== undefined)
    .map(([n]) => n)
  const resolve = tokenResolver(winners)
  /** name → { source, value } or { source, error }, or undefined when the look does not set it. */
  const valueOf = name => {
    const winner = winners.get(name)
    if (!winner || !winner.meta) return undefined
    const source = `${winner.rule.source}#${winner.meta.path.join('.')}`
    try {
      const value = resolve(name, [])
      return value === undefined ? undefined : { source, value: format(value) }
    } catch (error) {
      if (!(error instanceof Unevaluable)) throw error
      return { source, error: error.message }
    }
  }
  return { derived, valueOf }
}

/**
 * The table: `looks` (ids in order), `tokens` (name → `{ sources, values }`, with `values` one
 * string when every look agrees and an array in look order otherwise) and `unevaluable` (name →
 * the reason, for trees a native renderer cannot compute without a viewport or a layered
 * value type).
 */
export function derivationTable() {
  const all = lookWinners()
  const perLook = all.map(look => evaluateLook(look.winners))
  // Every token that is a derivation in at least one look, evaluated in every look through
  // whichever declaration holds it there.
  const names = [...new Set(perLook.flatMap(look => look.derived))].sort()
  const tokens = {}
  const unevaluable = {}
  for (const name of names) {
    const entries = perLook.map(look => look.valueOf(name))
    const failed = entries.find(entry => entry && entry.error)
    if (failed) {
      unevaluable[name] = failed.error
      continue
    }
    const values = entries.map(entry => (entry ? entry.value : null))
    tokens[name] = {
      sources: [...new Set(entries.filter(Boolean).map(entry => entry.source))],
      values: values.every(v => v === values[0]) ? values[0] : values,
    }
  }
  return { looks: all.map(look => look.id), tokens, unevaluable }
}

/** The table as the committed file: one token per line, so a diff shows which token moved. */
export function renderDerivationTable(table) {
  const entry = ([key, value]) => `    ${JSON.stringify(key)}: ${JSON.stringify(value)}`
  const block = object => Object.entries(object).map(entry).join(',\n')
  return `{
  "$comment": "GENERATED by \`pnpm generate:design\` from the derivation trees in packages/styles/src (scripts/derivation-values.mjs). Never edit by hand; \`pnpm check:generated\` fails when it differs.",
  "looks": ${JSON.stringify(table.looks)},
  "tokens": {
${block(table.tokens)}
  },
  "unevaluable": {
${block(table.unevaluable)}
  }
}
`
}
