/**
 * Craft lint for the design-system packages: raw colors, physical directions,
 * focus styles outside `:focus-visible`, focus rings drawn as box-shadows,
 * reads of `--a63-*` variables that do not exist, tokens painted outside
 * their role, internal tokens used outside the component packages, and, in the
 * templates and the docs site, boxes that scroll without a ScrollArea (see
 * packages/eslint-plugin/src/core/craft.mjs).
 * A name is known when the token manifest lists it or any styles source or
 * scanned file declares it.
 *
 * Existing violations live in docs/design-system/audits/craft-baseline.json.
 * The check fails on any violation the baseline does not cover, and on
 * baseline entries that no longer occur, so a fix must also shrink the
 * baseline. `--write` rewrites the baseline from the current source.
 *
 * Usage: node scripts/design-system/check-craft.mjs [--write]
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import {
  compareToBaseline,
  countViolations,
  declaredTokens,
  nearestPublicToken,
  roleTokens,
  scanCss,
  scanSource,
  tokenTiers,
} from '../../packages/eslint-plugin/src/core/craft.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const baselinePath = path.join(root, 'docs/design-system/audits/craft-baseline.json')
const sourceRoots = [
  'packages/ui-react/src',
  'packages/mdx/src',
  'packages/agent/src',
  'packages/templates/src',
]
// Code that ships to consumers as their own (templates copied by `atom63 copy`,
// the example apps) is held to the public token tier, like a consumer's app.
// The component packages' recipes are the tokens' implementation and may read
// internal tokens.
const consumerRoots = ['packages/templates/src']
// The docs site is a screen like a consumer's; only its scrolling is held here.
const nativeScrollRoots = ['apps/docs/src']
// Generated from the recipes, so its literals are the recipes' literals.
const generated = new Set(['packages/ui-react/src/styles/utilities.css'])

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const entryPath = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(entryPath, acc)
    else acc.push(entryPath)
  }
  return acc
}

const isScanned = file =>
  /\.(s?css|ts|tsx)$/.test(file) &&
  !/\.(test|stories)\.(ts|tsx)$/.test(file) &&
  !file.endsWith('.d.ts') &&
  !file.includes(`${path.sep}test${path.sep}`)

const sources = []
for (const sourceRoot of sourceRoots) {
  for (const absolute of walk(path.join(root, sourceRoot)).filter(isScanned)) {
    const file = path.relative(root, absolute).split(path.sep).join('/')
    if (generated.has(file)) continue
    // A recipe's native structure is printed into the component stylesheet the recipe
    // generates (packages/design/scripts/recipes.mjs); that output is checked, with the
    // recipe's own values, so the native file would count every finding twice.
    if (file.endsWith('.native.css')) continue
    sources.push({ file, text: readFileSync(absolute, 'utf8') })
  }
}

const manifest = JSON.parse(
  readFileSync(path.join(root, 'packages/styles/generated/atom63.tokens.json'), 'utf8')
)
const knownTokens = new Set(manifest.entries.map(entry => entry.cssVar))
for (const absolute of walk(path.join(root, 'packages/styles/src'))) {
  if (/\.css$/.test(absolute)) {
    for (const name of declaredTokens(readFileSync(absolute, 'utf8'))) knownTokens.add(name)
  }
}
for (const { text } of sources) for (const name of declaredTokens(text)) knownTokens.add(name)

const roles = roleTokens(
  JSON.parse(readFileSync(path.join(root, 'packages/styles/src/tailwind/roles.json'), 'utf8'))
)

const tiers = tokenTiers(manifest.entries, manifest.publicTier)
const isConsumer = file => consumerRoots.some(consumerRoot => file.startsWith(`${consumerRoot}/`))

const violations = []
for (const { file, text } of sources) {
  const fileTiers = isConsumer(file) ? tiers : undefined
  const found = /\.s?css$/.test(file)
    ? scanCss(text, { knownTokens, tiers: fileTiers, literals: true })
    : scanSource(text, { knownTokens, roles, tiers: fileTiers, literals: true })
  for (const violation of found) {
    // A component may scroll its own box (a menu, a Dialog's body): styles draws its bar like
    // ScrollArea's (utils/scroll-bar.css). Screens built from the components use ScrollArea.
    if (violation.rule === 'native-scroll' && !isConsumer(file)) continue
    violations.push({ file, ...violation })
  }
}

for (const screenRoot of nativeScrollRoots) {
  for (const absolute of walk(path.join(root, screenRoot)).filter(isScanned)) {
    const file = path.relative(root, absolute).split(path.sep).join('/')
    const scan = file.endsWith('.css') ? scanCss : scanSource
    for (const violation of scan(readFileSync(absolute, 'utf8'))) {
      if (violation.rule === 'native-scroll') violations.push({ file, ...violation })
    }
  }
}

const current = countViolations(violations)

if (process.argv.includes('--write')) {
  writeFileSync(baselinePath, `${JSON.stringify(current, null, 2)}\n`)
  const total = Object.values(current).reduce((sum, count) => sum + count, 0)
  process.stdout.write(
    `Wrote ${total} baseline violation(s) to ${path.relative(root, baselinePath)}\n`
  )
  process.exit(0)
}

const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'))
const { added, resolved } = compareToBaseline(current, baseline)

if (added.length > 0) {
  process.stderr.write('New craft violations:\n')
  for (const { key } of added) {
    const [rule, file, match] = key.split(' | ')
    const lines = violations
      .filter(v => v.rule === rule && v.file === file && v.match === match)
      .map(v => v.line)
    const nearest =
      rule === 'internal-token'
        ? nearestPublicToken(match, manifest.entries, manifest.publicTier, {
            forWrite: match.endsWith(':'),
          })
        : null
    const hint = nearest ? `  (same value as the public ${nearest})` : ''
    process.stderr.write(`  ${file}:${lines.join(',')}  ${rule}  ${match}${hint}\n`)
  }
}
if (resolved.length > 0) {
  process.stdout.write('Fixed, and still in the baseline. `pnpm check:craft --write` shrinks it:\n')
  for (const { key } of resolved) process.stdout.write(`  ${key}\n`)
}
if (added.length > 0) process.exit(1)

const total = Object.values(current).reduce((sum, count) => sum + count, 0)
process.stdout.write(`Craft check passed (${total} baseline violation(s) remaining).\n`)
