/**
 * Writes generated/rule-data.json from the design system's sources: the token
 * manifest, the tokens styles' CSS declares and the ones ui-react components set at
 * runtime, the public tier and the public
 * token to suggest for an internal one (a same-value stand-in, or the closest
 * choice when none has the same value), the Tailwind
 * color roles, each component contract's deprecated prop values, and the parts
 * each contract requires inside another, with the aliases ui-react exports
 * for either name, and the parts each recipe styles only inside its root.
 *
 * Usage: node scripts/generate-data.mjs [--check]
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { declaredTokens, nearestPublicToken, roleTokens, tokenTiers } from '../src/core/craft.mjs'
import { publicHints } from '../src/data/public-hints.mjs'

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const repo = path.resolve(packageRoot, '../..')
const outPath = path.join(packageRoot, 'generated/rule-data.json')
const read = relative => JSON.parse(readFileSync(path.join(repo, relative), 'utf8'))

const walk = dir =>
  readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]
  )

const manifest = read('packages/styles/generated/atom63.tokens.json')
const known = new Set(manifest.entries.map(entry => entry.cssVar))
for (const file of walk(path.join(repo, 'packages/styles/src')).filter(f => f.endsWith('.css'))) {
  for (const name of declaredTokens(readFileSync(file, 'utf8'))) known.add(name)
}
/* Variables a ui-react component writes on an element at runtime, such as AppView's
   `--a63-app-view-top-bar-size`: they resolve, so reading them is not unknown (#697). */
for (const file of walk(path.join(repo, 'packages/ui-react/src')).filter(
  f => /\.tsx?$/.test(f) && !/\.(stories|test)\./.test(f)
)) {
  for (const [, name] of readFileSync(file, 'utf8').matchAll(
    /setProperty\(\s*['"](--a63-[\w-]+)['"]/g
  ))
    known.add(name)
}

const tiers = Object.fromEntries(
  [...tokenTiers(manifest.entries, manifest.publicTier)].sort(([a], [b]) => a.localeCompare(b))
)
// A value written in from the inlined Tailwind palette keeps its source as its one
// alias; read it as that alias, so the palette still points at the public token.
const aliasEntries = manifest.entries.map(entry =>
  entry.aliases?.length === 1 && !entry.value.includes('var(')
    ? { ...entry, value: `var(${entry.aliases[0]})` }
    : entry
)
const nearestPublic = {}
for (const [name, { tier }] of Object.entries(tiers)) {
  if (tier !== 'internal') continue
  const nearest = nearestPublicToken(name, aliasEntries, manifest.publicTier)
  if (nearest) nearestPublic[name] = nearest
}
const hints = publicHints(
  manifest.entries.filter(entry => tiers[entry.cssVar]?.tier === 'internal'),
  nearestPublic
)

const pascal = slug => slug.replace(/(^|-)([a-z])/g, (_, __, letter) => letter.toUpperCase())
/* A contract list and the prop that takes its values, where the contract does not say. */
const conventionalProps = { sizes: 'size', variants: 'variant' }
const contractsDir = path.join(repo, 'packages/ui-foundation/contracts/components')
/* `export { DialogPopup as DialogContent }` and `export const SelectContent = SelectPopup`
   in ui-react: each name with its aliases. */
const uiReact = path.join(repo, 'packages/ui-react/src/components')
const exported = new Set()
const aliasesOf = new Map()
for (const file of walk(uiReact).filter(f => /\.tsx?$/.test(f) && !/\.(stories|test)\./.test(f))) {
  const text = readFileSync(file, 'utf8')
  for (const match of text.matchAll(/^export (?:function|const) ([A-Z]\w*)/gm))
    exported.add(match[1])
  for (const match of text.matchAll(/^export const ([A-Z]\w*) = ([A-Z]\w*)$/gm))
    aliasesOf.set(match[2], [...(aliasesOf.get(match[2]) ?? []), match[1]])
  for (const block of text.matchAll(/^export \{([^}]*)\}/gm)) {
    for (const match of block[1].matchAll(/\b([A-Z]\w*) as ([A-Z]\w*)/g)) {
      exported.add(match[2])
      aliasesOf.set(match[1], [...(aliasesOf.get(match[1]) ?? []), match[2]])
    }
  }
}
const withAliases = name => {
  if (!exported.has(name)) {
    throw new Error(
      `A contract's requiredParts names ${name}, which @atom63/ui-react does not export.`
    )
  }
  return [name, ...(aliasesOf.get(name) ?? []).sort()]
}
/* Each contract's deprecated aliases, keyed by the ui-react parts that take them: the
   exported functions in the component's source that resolve the alias
   (`size === 'default'`). Matching by name prefix instead put the AlertDialog
   popup's `variant` alias on AlertDialogAction, which takes Button's variants (#698). */
const exportedFunctions = file => {
  const text = readFileSync(file, 'utf8')
  return [...text.matchAll(/^export function ([A-Z]\w*)\b[\s\S]*?^\}$/gm)].map(match => ({
    name: match[1],
    body: match[0],
  }))
}
const deprecatedValues = {}
for (const name of readdirSync(contractsDir)
  .filter(f => f.endsWith('.json'))
  .sort()) {
  const contract = JSON.parse(readFileSync(path.join(contractsDir, name), 'utf8'))
  const webProps = contract.intent?.platforms?.web?.props ?? {}
  const source = path.join(uiReact, contract.component, `${contract.component}.tsx`)
  for (const [listName, list] of Object.entries(contract.lists)) {
    const aliases = list && !Array.isArray(list) ? list.deprecatedAliases : undefined
    if (!aliases || Object.keys(aliases).length === 0) continue
    const prop =
      Object.entries(webProps).find(([, spec]) => spec?.list === listName)?.[0] ??
      conventionalProps[listName]
    if (!prop) continue
    const literals = Object.keys(aliases).map(alias => `=== '${alias}'`)
    const parts = exportedFunctions(source).filter(({ body }) =>
      literals.some(literal => body.includes(literal))
    )
    if (parts.length === 0) {
      throw new Error(
        `${name} lists deprecated ${listName} aliases, but no part in ${path.relative(repo, source)} resolves them.`
      )
    }
    for (const part of parts.flatMap(({ name: partName }) => [
      partName,
      ...(aliasesOf.get(partName) ?? []),
    ])) {
      deprecatedValues[part] ??= {}
      deprecatedValues[part][prop] = aliases
    }
  }
}
const sortedDeprecatedValues = Object.fromEntries(
  Object.entries(deprecatedValues).sort(([a], [b]) => a.localeCompare(b))
)

const requiredParts = []
for (const name of readdirSync(contractsDir)
  .filter(f => f.endsWith('.json'))
  .sort()) {
  const contract = JSON.parse(readFileSync(path.join(contractsDir, name), 'utf8'))
  for (const required of contract.composition?.requiredParts ?? []) {
    requiredParts.push({
      part: withAliases(required.part),
      within: withAliases(required.within),
      reason: required.reason,
    })
  }
}

/* Parts a recipe styles only inside its root's class (`.a63-AlertDialog-popup
   .a63-AlertDialog-header`), from each binding: the root and the part are the
   ui-react functions that put that class on their element. A part function that
   renders any component's root class (a Toggle in a ToggleGroup) stands alone,
   so it is not scoped. */
const functionsWithClass = new Map()
for (const file of walk(uiReact).filter(f => /\.tsx$/.test(f) && !/\.(stories|test)\./.test(f))) {
  for (const { name: functionName, body } of exportedFunctions(file)) {
    for (const [, className] of body.matchAll(/['"`](a63-[A-Z][\w-]*)['"`\s]/g)) {
      const names = functionsWithClass.get(className) ?? new Set()
      names.add(functionName)
      functionsWithClass.set(className, names)
    }
  }
}
const bindings = walk(uiReact)
  .filter(f => f.endsWith('.binding.json'))
  .sort()
  .map(file => JSON.parse(readFileSync(file, 'utf8')))
  .filter(binding => typeof binding.root === 'string')
  .map(binding => ({ ...binding, rootClass: binding.root.match(/^\.(a63-[\w-]+)/)?.[1] }))
const rootClasses = new Set(bindings.map(binding => binding.rootClass))
const rootFunctions = new Set(
  [...rootClasses].flatMap(rootClass => [...(functionsWithClass.get(rootClass) ?? [])])
)
const scopedParts = []
const seenScopes = new Set()
for (const binding of bindings) {
  const { rootClass } = binding
  const roots = [...(rootClass ? (functionsWithClass.get(rootClass) ?? []) : [])].sort()
  if (!rootClass || roots.length === 0) continue
  for (const selector of Object.values(binding.parts ?? {})) {
    const partClass = typeof selector === 'string' ? selector.match(/^ \.(a63-[\w-]+)$/)?.[1] : null
    if (!partClass || rootClasses.has(partClass)) continue
    const parts = [...(functionsWithClass.get(partClass) ?? [])]
      .filter(part => !rootFunctions.has(part))
      .sort()
    const key = `${rootClass} ${parts.join(' ')}`
    if (parts.length === 0 || seenScopes.has(key)) continue
    seenScopes.add(key)
    scopedParts.push({
      part: parts.flatMap(part => withAliases(part)),
      within: roots.flatMap(root => withAliases(root)),
      rootClass,
    })
  }
}

const data = {
  generatedBy: 'packages/eslint-plugin/scripts/generate-data.mjs',
  knownTokens: [...known].sort(),
  roles: roleTokens(read('packages/styles/src/tailwind/roles.json')),
  tiers,
  nearestPublic,
  publicHints: hints,
  deprecatedValues: sortedDeprecatedValues,
  requiredParts,
  scopedParts,
}
const text = `${JSON.stringify(data, null, 2)}\n`

if (process.argv.includes('--check')) {
  let current = null
  try {
    current = readFileSync(outPath, 'utf8')
  } catch {}
  if (current !== text) {
    process.stderr.write(
      'generated/rule-data.json is stale. Run: pnpm --filter @atom63/eslint-plugin generate:data\n'
    )
    process.exit(1)
  }
  process.stdout.write('Rule data is current.\n')
} else {
  writeFileSync(outPath, text)
  process.stdout.write(`Wrote ${path.relative(repo, outPath)}\n`)
}
