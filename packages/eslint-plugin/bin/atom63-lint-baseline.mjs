#!/usr/bin/env node
/**
 * Writes a per-file baseline for the atom63 rules from ESLint's JSON output,
 * so an existing codebase can adopt the rules and pay its findings down:
 *
 *   eslint -f json . | atom63-lint-baseline > atom63-baseline.json
 *
 * The output maps each rule to `{ file: count }`, with files relative to the
 * current directory. Pass a rule's entry as its `baseline` option:
 *
 *   import baseline from './atom63-baseline.json' with { type: 'json' }
 *   rules: { 'atom63/raw-color': ['error', { baseline: baseline['raw-color'] }] }
 */
import path from 'node:path'
import process from 'node:process'

let input = ''
for await (const chunk of process.stdin) input += chunk

const baseline = {}
for (const result of JSON.parse(input)) {
  const file = path.relative(process.cwd(), result.filePath).split(path.sep).join('/')
  for (const message of result.messages) {
    const rule = /^atom63\/(.+)$/.exec(message.ruleId ?? '')?.[1]
    // A file under its baseline reports one "lower the baseline" message; it is not a finding.
    if (!rule || /baseline allows for this rule/.test(message.message)) continue
    baseline[rule] ??= {}
    baseline[rule][file] = (baseline[rule][file] ?? 0) + 1
  }
}
const sorted = object =>
  Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)))
for (const rule of Object.keys(baseline)) baseline[rule] = sorted(baseline[rule])
process.stdout.write(`${JSON.stringify(sorted(baseline), null, 2)}\n`)
