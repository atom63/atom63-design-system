// ADR 0010 provenance: every entry of the token manifest names its source, and that source
// exists. A generated value with no source ID fails here (the manifest generator also throws
// on a generated rule with no `/* source: … */` comment).
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')
const manifest = JSON.parse(
  readFileSync(path.join(root, 'packages/styles/generated/atom63.tokens.json'), 'utf8')
)

/** The value a JSON pointer (`#/sets/light`) names in a document; `#` is the whole document. */
function resolvePointer(document, pointer) {
  const parts = pointer.replace(/^#\/?/, '')
  if (parts === '') return document
  return parts
    .split('/')
    .map(part => part.replaceAll('~1', '/').replaceAll('~0', '~'))
    .reduce((node, key) => (node === undefined ? undefined : node[key]), document)
}

test('every manifest entry names a source that exists', () => {
  const documents = new Map()
  const problems = []
  for (const entry of manifest.entries) {
    if (!entry.source) {
      problems.push(`${entry.cssVar} in ${entry.sourceFile}: no source`)
      continue
    }
    const [file, pointer] = entry.source.split('#')
    if (!existsSync(path.join(root, file))) {
      problems.push(`${entry.cssVar}: ${file} does not exist`)
      continue
    }
    if (pointer === undefined) {
      // Only a hand-written native value is its own source.
      if (!file.endsWith('.native.css')) problems.push(`${entry.cssVar}: ${file} has no pointer`)
      continue
    }
    if (!documents.has(file))
      documents.set(file, JSON.parse(readFileSync(path.join(root, file), 'utf8')))
    if (resolvePointer(documents.get(file), `#${pointer}`) === undefined)
      problems.push(`${entry.cssVar}: ${entry.source} does not resolve`)
  }
  assert.deepEqual(problems, [])
})
