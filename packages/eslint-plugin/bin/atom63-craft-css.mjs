#!/usr/bin/env node
/**
 * Holds a project's stylesheets to the Atom63 craft rules, the same scanner
 * `check:craft` runs on the design system's CSS. ESLint reads only scripts, so
 * this is the check for `.css` files:
 *
 *   atom63-craft-css [paths…] [--baseline <file>] [--write-baseline] [--fix]
 *
 * Paths are files or directories (default `src`); directories are searched for
 * `.css` files, skipping `node_modules`, `dist` and dot folders. The rules are
 * `raw-color`, `raw-z-index`, `raw-motion`, `raw-shadow`, `raw-radius`,
 * `physical-properties`, `focus-visible`, `focus-ring-outline`, `mode-branch`,
 * `unknown-token`, `token-role`, `internal-token`, `internal-primitive` and
 * `grid-columns` (see the package README). A name the scanned files declare
 * themselves (`--app-gap: …`) is the project's own and is not unknown.
 *
 * `--baseline <file>` reads per-rule, per-file counts in the shape
 * `atom63-lint-baseline` writes (`{ "raw-color": { "src/app.css": 3 } }`): a
 * file at its count passes, a file over it reports every finding for that
 * rule, and a file under it asks for the count to come down.
 * `--write-baseline` writes the current counts to that file instead.
 *
 * `--fix` rewrites reads of an internal token that a public token stands in for
 * with the same value (`var(--a63-overlay-shadow)` → `var(--a63-elevation-3)`),
 * before scanning. Writes are left alone: setting the public token would reach
 * every component that reads it.
 *
 * Exits 1 when a finding is over its baseline.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'

import { declaredTokens, scanCss } from '../src/core/craft.mjs'
import { PLAIN_VALUES } from '../src/data/plain-values.mjs'
import { knownTokens, nearestPublic, publicHints, tiers } from '../src/lib/data.mjs'

const args = process.argv.slice(2)
const flag = name => args.includes(name)
const valueOf = name => {
  const index = args.indexOf(name)
  return index === -1 ? undefined : args[index + 1]
}
const baselinePath = valueOf('--baseline')
const paths = args.filter((arg, index) => !arg.startsWith('--') && args[index - 1] !== '--baseline')
if (flag('--write-baseline') && !baselinePath) {
  process.stderr.write('--write-baseline needs --baseline <file>.\n')
  process.exit(2)
}

const SKIP = /^(?:node_modules|dist|build|coverage)$|^\./
/** @param {string} target @returns {string[]} */
const cssFiles = target => {
  const stat = statSync(target)
  if (stat.isFile()) return target.endsWith('.css') ? [target] : []
  return readdirSync(target, { withFileTypes: true }).flatMap(entry =>
    SKIP.test(entry.name) ? [] : cssFiles(path.join(target, entry.name))
  )
}
const files = [...new Set((paths.length > 0 ? paths : ['src']).flatMap(cssFiles))].sort()
const relative = file => path.relative(process.cwd(), file).split(path.sep).join('/')

const escape = name => name.replace(/[-]/g, '\\-')
/** Swap reads of internal tokens for the public token with the same value. */
const fixReads = css =>
  Object.entries(nearestPublic).reduce(
    (text, [name, replacement]) =>
      text.replace(new RegExp(`var\\(\\s*${escape(name)}(?![\\w-])`, 'g'), `var(${replacement}`),
    css
  )

const sources = new Map()
for (const file of files) {
  let css = readFileSync(file, 'utf8')
  if (flag('--fix')) {
    const fixed = fixReads(css)
    if (fixed !== css) {
      writeFileSync(file, fixed)
      process.stdout.write(`Fixed internal token reads in ${relative(file)}\n`)
      css = fixed
    }
  }
  sources.set(file, css)
}
const known = new Set(knownTokens)
for (const css of sources.values()) for (const name of declaredTokens(css)) known.add(name)

/** @type {{ file: string, rule: string, match: string, line: number }[]} */
const findings = []
for (const [file, css] of sources) {
  for (const finding of scanCss(css, { knownTokens: known, tiers })) {
    findings.push({ file: relative(file), ...finding })
  }
}

/** @type {Record<string, Record<string, number>>} */
const counts = {}
for (const { rule, file } of findings) {
  counts[rule] ??= {}
  counts[rule][file] = (counts[rule][file] ?? 0) + 1
}

if (flag('--write-baseline') && baselinePath) {
  const sorted = Object.fromEntries(
    Object.keys(counts)
      .sort()
      .map(rule => [rule, Object.fromEntries(Object.entries(counts[rule]).sort())])
  )
  writeFileSync(baselinePath, `${JSON.stringify(sorted, null, 2)}\n`)
  process.stdout.write(`Wrote ${findings.length} finding(s) to ${baselinePath}\n`)
  process.exit(0)
}

/** @type {Record<string, Record<string, number>>} */
const baseline = baselinePath ? JSON.parse(readFileSync(baselinePath, 'utf8')) : {}

const suggestion = (rule, match) => {
  if (rule !== 'internal-token' && rule !== 'internal-primitive') return ''
  const name = match.replace(/:$/, '')
  if (nearestPublic[name] && !match.endsWith(':')) {
    return `  (use ${nearestPublic[name]}, same value; --fix swaps it in)`
  }
  if (publicHints[name]) return `  (closest public choice: ${publicHints[name]}; its value differs)`
  if (Object.hasOwn(PLAIN_VALUES, name)) {
    return `  (inside a component use ${PLAIN_VALUES[name].css}, the same value)`
  }
  return ''
}

let over = 0
const lower = []
for (const { rule, file, match, line } of findings) {
  if ((counts[rule]?.[file] ?? 0) <= (baseline[rule]?.[file] ?? 0)) continue
  over += 1
  process.stderr.write(`${file}:${line}  ${rule}  ${match}${suggestion(rule, match)}\n`)
}
for (const [rule, byFile] of Object.entries(baseline)) {
  for (const [file, allowed] of Object.entries(byFile)) {
    const count = counts[rule]?.[file] ?? 0
    if (count < allowed) lower.push(`${rule} ${file}: ${count} of ${allowed}`)
  }
}
if (lower.length > 0) {
  process.stdout.write(
    `Lower these baseline counts (or run --write-baseline):\n  ${lower.join('\n  ')}\n`
  )
}
if (over > 0) {
  process.stderr.write(`\n${over} craft finding(s) in ${files.length} stylesheet(s).\n`)
  process.exit(1)
}
process.stdout.write(`Craft check passed for ${files.length} stylesheet(s).\n`)
