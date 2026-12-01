/**
 * Writes generated/rule-data.json from the design system's sources: the token
 * manifest and the tokens styles' CSS declares, the public tier, the Tailwind
 * color roles, and each component contract's deprecated prop values.
 *
 * Usage: node scripts/generate-data.mjs [--check]
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { declaredTokens, nearestPublicToken, roleTokens, tokenTiers } from '../src/core/craft.mjs'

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

const tiers = Object.fromEntries(
  [...tokenTiers(manifest.entries, manifest.publicTier)].sort(([a], [b]) => a.localeCompare(b))
)
const nearestPublic = {}
for (const [name, { tier }] of Object.entries(tiers)) {
  if (tier !== 'internal') continue
  const nearest = nearestPublicToken(name, manifest.entries, manifest.publicTier)
  if (nearest) nearestPublic[name] = nearest
}

const pascal = slug => slug.replace(/(^|-)([a-z])/g, (_, __, letter) => letter.toUpperCase())
/* A contract list and the prop that takes its values, where the contract does not say. */
const conventionalProps = { sizes: 'size', variants: 'variant' }
const contractsDir = path.join(repo, 'packages/ui-foundation/contracts/components')
const deprecatedValues = {}
for (const name of readdirSync(contractsDir)
  .filter(f => f.endsWith('.json'))
  .sort()) {
  const contract = JSON.parse(readFileSync(path.join(contractsDir, name), 'utf8'))
  const webProps = contract.intent?.platforms?.web?.props ?? {}
  for (const [listName, list] of Object.entries(contract.lists)) {
    const aliases = list && !Array.isArray(list) ? list.deprecatedAliases : undefined
    if (!aliases || Object.keys(aliases).length === 0) continue
    const prop =
      Object.entries(webProps).find(([, spec]) => spec?.list === listName)?.[0] ??
      conventionalProps[listName]
    if (!prop) continue
    const component = pascal(contract.component)
    deprecatedValues[component] ??= {}
    deprecatedValues[component][prop] = aliases
  }
}

const data = {
  generatedBy: 'packages/eslint-plugin/scripts/generate-data.mjs',
  knownTokens: [...known].sort(),
  roles: roleTokens(read('packages/styles/src/tailwind/roles.json')),
  tiers,
  nearestPublic,
  deprecatedValues,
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
