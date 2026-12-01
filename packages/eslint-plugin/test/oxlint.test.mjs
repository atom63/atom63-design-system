// Oxlint loads the plugin as a JS plugin. This runs both linters over the
// same fixture and expects the same findings, so a rule that relies on an
// ESLint-only API shows up here rather than in a consumer's Oxlint run.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { Linter } from 'eslint'
import tseslint from 'typescript-eslint'

import plugin from '../src/index.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const fixture = path.join(here, 'fixtures/screen.tsx')
const entry = path.join(here, '../src/index.mjs')
const ruleNames = Object.keys(plugin.rules).sort()

function eslintFindings() {
  const linter = new Linter({ configType: 'flat' })
  const source = readFileSync(fixture, 'utf8')
  const messages = linter.verify(
    source,
    [
      {
        files: ['**/*.tsx'],
        languageOptions: {
          parser: tseslint.parser,
          parserOptions: { ecmaFeatures: { jsx: true } },
        },
        plugins: { atom63: plugin },
        rules: Object.fromEntries(ruleNames.map(name => [`atom63/${name}`, 'warn'])),
      },
    ],
    fixture
  )
  return messages.map(m => `${m.line} ${m.ruleId.replace('atom63/', '')}`).sort()
}

function oxlintFindings() {
  const dir = mkdtempSync(path.join(tmpdir(), 'atom63-oxlint-'))
  const config = path.join(dir, '.oxlintrc.json')
  writeFileSync(
    config,
    JSON.stringify({
      jsPlugins: [entry],
      rules: Object.fromEntries(ruleNames.map(name => [`@atom63/${name}`, 'warn'])),
    })
  )
  const bin = path.join(here, '../node_modules/oxlint/bin/oxlint')
  const out = execFileSync(process.execPath, [bin, '-c', config, '-f', 'json', fixture], {
    encoding: 'utf8',
  })
  return JSON.parse(out)
    .diagnostics.map(d => `${d.labels[0].span.line} ${d.code.replace(/^@atom63\((.*)\)$/, '$1')}`)
    .sort()
}

test('Oxlint reports what ESLint reports', () => {
  const expected = eslintFindings()
  assert.ok(expected.length >= 8, `the fixture should trip most rules, got ${expected.length}`)
  const actual = oxlintFindings()
  assert.deepEqual(actual, expected)
})
