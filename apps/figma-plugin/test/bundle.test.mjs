import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildScripts, MAX_CHARS } from '../scripts/build.mjs'
import { buildSpec } from '../src/spec.mjs'
import { fakeFigma } from './fake-figma.mjs'

const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor

/**
 * Runs a built script the way use_figma does: a function body with `figma` in scope, and a
 * global, as the engine the script loads from the file reads it.
 */
const runScript = (code, figma) => {
  globalThis.figma = figma
  return new AsyncFunction('figma', code)(figma)
}

const spec = buildSpec()
const scripts = await buildScripts(spec)
const install = scripts.find(([file]) => file === '00-engine.js')[1]
const compare = scripts.filter(([file]) => file.endsWith('-compare.js'))
const syncs = scripts.filter(([file]) => file.endsWith('-sync.js'))

test('every script fits in one use_figma call', () => {
  for (const [file, code] of scripts) assert.ok(code.length <= MAX_CHARS, `${file}: ${code.length}`)
})

test('the chunks hold the whole spec, each variable once', () => {
  const names = compare.flatMap(([, , chunk]) =>
    chunk.collections.flatMap(c => c.variables.map(v => v.css))
  )
  assert.deepEqual(names.sort(), spec.collections.flatMap(c => c.variables.map(v => v.css)).sort())
  assert.equal(
    compare.reduce((n, [, , chunk]) => n + chunk.textStyles.length, 0),
    spec.textStyles.length
  )
})

test('the chunks in order compare, sync, then compare all same', async () => {
  const { figma, state, variables } = fakeFigma()
  await runScript(install, figma)
  state.writes = 0
  for (const [file, code] of compare) {
    const result = await runScript(code, figma)
    assert.equal(result.mode, 'compare', file)
    assert.deepEqual(result.warnings, [], file)
  }
  assert.equal(state.writes, 0, 'compare writes nothing')

  for (const [file, code] of syncs) {
    const result = await runScript(code, figma)
    assert.deepEqual(result.warnings, [], file)
    assert.deepEqual(result.after.changes, [], `${file}: nothing differs after the sync`)
    assert.equal(result.counts.extra, 0, file)
  }
  assert.equal(
    variables.length,
    spec.collections.reduce((n, c) => n + c.variables.length, 0)
  )

  const writes = state.writes
  for (const [file, code] of syncs) {
    const result = await runScript(code, figma)
    assert.equal(
      result.counts.add + result.counts.update + result.counts.extra + result.counts.conflict,
      0,
      file
    )
  }
  assert.equal(state.writes, writes, 'a second pass writes nothing')
})
