/**
 * The shadcn bridge (compat/a63-from-shadcn.json): the `--a63-*` layer a shadcn host that does
 * not load the Atom63 foundation needs to render `@atom63/ui-react` recipes. Each token is either
 * written in terms of the host's shadcn variables (`var(--primary)`), a flat value of the bridge's
 * own (shadcn has no bevel or gloss), or `{ "from": "foundation" }`: the foundation's own value,
 * read from the token manifest and resolved to the literal it takes at `:root` in the block's
 * context (dark mode, or under the block's at-rule: the context's own declaration, else the
 * `:root` one with the context's values), so the bridge can never drift from it.
 *
 * `renderCompatBridge` prints `packages/styles/src/compat/a63-from-shadcn.css`.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')

export const compatBridgeSource = 'compat/a63-from-shadcn.json'
export const compatBridgeOutput = 'packages/styles/src/compat/a63-from-shadcn.css'
export const manifestFile = 'packages/styles/generated/atom63.tokens.json'

const branches = scope => scope.split(/,(?![^(]*\))/).map(branch => branch.trim())
const sameConditions = (a = [], b = []) => a.length === b.length && a.every((c, i) => c === b[i])

/**
 * name → value of every manifest token the foundation declares in one context: on `:root`
 * (`mode: 'dark'`: the dark mode scope) under exactly `conditions`.
 */
export function contextValues(manifest, { mode, conditions = [] } = {}) {
  const values = new Map()
  for (const entry of manifest.entries) {
    if (!sameConditions(entry.conditions, conditions)) continue
    const inContext =
      mode === 'dark'
        ? branches(entry.scope).some(branch => /^:is\(\.dark\b/.test(branch))
        : branches(entry.scope).includes(':root')
    if (inContext) values.set(entry.cssVar, entry.value)
  }
  return values
}

/** The index of the parenthesis that closes the one at `open`. */
function closing(text, open) {
  let depth = 0
  for (let index = open; index < text.length; index++) {
    if (text[index] === '(') depth++
    else if (text[index] === ')' && --depth === 0) return index
  }
  throw new Error(`unbalanced parentheses in ${text}`)
}

/** Splits `text` at its top-level commas. */
function topLevel(text) {
  const parts = []
  let depth = 0
  let start = 0
  for (let index = 0; index < text.length; index++) {
    if (text[index] === '(') depth++
    else if (text[index] === ')') depth--
    else if (text[index] === ',' && depth === 0) {
      parts.push(text.slice(start, index))
      start = index + 1
    }
  }
  parts.push(text.slice(start))
  return parts
}

/**
 * `value` with every `var()` replaced by what it resolves to: `context`, then `base`, then the
 * fallback. A variable neither declares, with no fallback, stays a `var()`.
 */
export function resolveValue(value, context, base = context, seen = new Set()) {
  const start = value.indexOf('var(')
  if (start < 0) return value
  const end = closing(value, start + 3)
  const [name, ...fallback] = topLevel(value.slice(start + 4, end))
  const variable = name.trim()
  let replacement
  if (seen.has(variable)) throw new Error(`${variable} reads itself`)
  const declared = context.get(variable) ?? base.get(variable)
  if (declared !== undefined) {
    replacement = resolveValue(declared, context, base, new Set([...seen, variable]))
  } else if (fallback.length > 0) {
    replacement = resolveValue(fallback.join(',').trim(), context, base, seen)
  } else {
    replacement = value.slice(start, end + 1)
  }
  return (
    value.slice(0, start) + replacement + resolveValue(value.slice(end + 1), context, base, seen)
  )
}

/** Problems with the bridge source against the manifest, as strings. */
export function compatBridgeProblems(data, manifest) {
  const problems = []
  const rootValues = contextValues(manifest)
  for (const [index, block] of data.blocks.entries()) {
    const context = contextValues(manifest, {
      mode: block.mode,
      conditions: block.atRule ? [block.atRule] : [],
    })
    for (const group of block.groups) {
      for (const [name, value] of Object.entries(group.tokens)) {
        if (typeof value === 'string') continue
        const declared = context.get(name) ?? rootValues.get(name)
        if (declared === undefined) {
          problems.push(
            `${compatBridgeSource} /blocks/${index}: ${name} comes from the foundation, which does not declare it`
          )
          continue
        }
        const literal = resolveValue(declared, context, rootValues)
        if (/var\(/.test(literal)) {
          problems.push(
            `${compatBridgeSource} /blocks/${index}: ${name} resolves to ${literal}, which still reads a variable the bridge does not define`
          )
        }
      }
    }
  }
  return problems
}

/** A comment, its paragraphs wrapped at 92 columns. */
function comment(text) {
  const lines = text
    .replaceAll('*/', '* /')
    .split('\n')
    .flatMap(paragraph => {
      const wrapped = ['']
      for (const word of paragraph.split(' ').filter(Boolean)) {
        const line = wrapped[wrapped.length - 1]
        if (line && line.length + word.length + 1 > 88) wrapped.push(word)
        else wrapped[wrapped.length - 1] = line ? `${line} ${word}` : word
      }
      return wrapped
    })
  return `/* ${lines.join('\n   ').replaceAll(/ +\n/g, '\n')} */`
}

/** The bridge stylesheet, before formatting. */
export function renderCompatBridge(data, manifest) {
  const problems = compatBridgeProblems(data, manifest)
  if (problems.length) throw new Error(problems.join('\n'))
  const rootValues = contextValues(manifest)
  const header = [
    '/*',
    ...data.$description.split('\n').map(line => ` * ${line}`.trimEnd()),
    ' *',
    ` * Generated from packages/design/${compatBridgeSource} by \`pnpm generate:design\`.`,
    ' * Do not edit; change the source. A value taken from the foundation is resolved from the',
    ' * token manifest, so it follows the foundation.',
    ' */',
  ].join('\n')
  const blocks = data.blocks.map(block => {
    const context = contextValues(manifest, {
      mode: block.mode,
      conditions: block.atRule ? [block.atRule] : [],
    })
    const body = block.groups
      .map(group => {
        const lines = Object.entries(group.tokens).map(([name, value]) => {
          const css =
            typeof value === 'string'
              ? value
              : resolveValue(context.get(name) ?? rootValues.get(name), context, rootValues)
          return `${name}: ${css};`
        })
        return [...(group.comment ? [comment(group.comment)] : []), ...lines].join('\n')
      })
      .join('\n\n')
    const rule = `${block.selector} {\n${body}\n}`
    const wrapped = block.atRule ? `${block.atRule} {\n${rule}\n}` : rule
    return [...(block.comment ? [comment(block.comment)] : []), wrapped].join('\n')
  })
  return `${header}\n\n${blocks.join('\n\n')}\n`
}

/** The manifest the bridge reads. */
export const readManifest = () => JSON.parse(readFileSync(path.join(root, manifestFile), 'utf8'))
