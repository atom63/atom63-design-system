import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { it } from 'node:test'

import { publishedPackageDirs } from '../published-packages.mjs'

const read = relative => readFileSync(new URL(`../../../${relative}`, import.meta.url), 'utf8')
const manifests = publishedPackageDirs.map(dir => JSON.parse(read(`${dir}/package.json`)))
const publishedNames = manifests.map(manifest => manifest.name).sort()

it('the release workflow publishes the same packages as the scripts', () => {
  const workflow = read('.github/workflows/release-beta.yml')
  const line = /^\s*PUBLISHED_PACKAGES:\s*(.+)$/m.exec(workflow)
  assert.ok(line, 'release-beta.yml has no PUBLISHED_PACKAGES')
  assert.deepEqual(line[1].trim().split(/\s+/), publishedPackageDirs)
})

it('every published package is public', () => {
  for (const manifest of manifests) {
    assert.notEqual(manifest.private, true, `${manifest.name} is private`)
  }
})

// A package missing from the table gets no trusted publisher, and its first release fails with a 403.
it('the trusted-publisher table names every published package', () => {
  const doc = read('docs/design-system/release-automation.md')
  const rows = [...doc.matchAll(/^\| `(@atom63\/[\w-]+)` \|/gm)].map(match => match[1])
  assert.deepEqual(rows.sort(), publishedNames)
})

it('the changeset list in AGENTS.md names every published package', () => {
  const list = /\*\*Changesets:\*\* a change to a published package \(([^;]+);/.exec(
    read('AGENTS.md')
  )
  assert.ok(list, 'AGENTS.md has no changeset list')
  const names = [...list[1].matchAll(/`(@atom63\/[\w-]+)`/g)].map(match => match[1])
  assert.deepEqual(names.sort(), publishedNames)
})
