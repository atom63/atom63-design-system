import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

import { loadContractSources, sections } from './component-contracts.mjs'

/**
 * The root of @atom63/ui-foundation is what 1.0 freezes, so it holds one value per component, its
 * contract, and only the types and helpers another published package imports. Everything else a
 * component declares is read from the contract (`buttonContract.sizes`).
 */
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const read = file => readFileSync(path.join(root, file), 'utf8')

const names = list =>
  list
    .split(',')
    .map(name => name.trim().replace(/^type /, ''))
    .filter(Boolean)

/** What the sources a consumer installs import from the root: packages, templates and the starter. */
function importedByConsumers() {
  const files = globSync(
    [
      'packages/{ui-react,mdx,inform,agent,widgets,desktop,templates}/src/**/*.{ts,tsx}',
      'packages/create/starter/**/*.{ts,tsx}',
    ],
    { cwd: root, exclude: file => /node_modules|\.(test|stories)\.tsx?$/.test(file) }
  )
  const imported = new Set()
  for (const file of files) {
    for (const [, list] of read(file).matchAll(
      /(?:import|export)\s+(?:type\s+)?\{([^}]*)\}\s*from\s*'@atom63\/ui-foundation'/g
    )) {
      for (const name of names(list)) imported.add(name.split(/\s+as\s+/)[0])
    }
  }
  return imported
}

describe('the root of @atom63/ui-foundation', () => {
  it('exports one contract per component, and otherwise only what a published package imports', () => {
    const imported = importedByConsumers()
    assert.ok(imported.size > 100, 'found the imports')
    const unused = []
    for (const [, type, list] of read('packages/ui-foundation/src/index.ts').matchAll(
      /export (type )?\{([^}]*)\} from '\.\/components\//g
    )) {
      for (const name of names(list)) {
        if ((type || !name.endsWith('Contract')) && !imported.has(name)) unused.push(name)
      }
    }
    assert.deepEqual(unused, [], 'read these from the component contract instead')
  })

  it('leaves nothing out of reach: every list of a component is a field of its contract', () => {
    const missing = []
    for (const source of loadContractSources(root).values()) {
      for (const section of sections(source)) {
        if (!section.contract) continue
        const fields = JSON.stringify(section.contract)
        for (const list of Object.keys(section.lists)) {
          if (!fields.includes(`/lists/${list}"`)) missing.push(`${source.name}.${list}`)
        }
      }
    }
    assert.deepEqual(missing, [])
  })
})
