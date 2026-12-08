import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bundle, OUTPUTS } from '../scripts/build.mjs'
import { fakeFigma } from './fake-figma.mjs'

const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor

/** Runs a built script the way use_figma does: a function body with `figma` in scope. */
const runScript = (code, figma) => new AsyncFunction('figma', code)(figma)

test('the built scripts compare, sync, then compare all same', async () => {
  const [compareCode, syncCode] = await Promise.all(
    OUTPUTS.map(([file, options]) => bundle(options, file, false))
  )
  const { figma, state } = fakeFigma()

  const before = await runScript(compareCode, figma)
  assert.equal(before.mode, 'compare')
  assert.equal(state.writes, 0, 'compare writes nothing')
  assert.deepEqual(
    Object.keys(before.counts).filter(k => before.counts[k] > 0),
    ['add']
  )
  assert.ok(before.notListed > 0, 'a long list says how many changes it left out')

  const synced = await runScript(syncCode, figma)
  assert.equal(synced.mode, 'sync')
  assert.deepEqual(synced.warnings, [])
  assert.deepEqual(synced.after.changes, [], 'nothing differs after the sync')

  const after = await runScript(compareCode, figma)
  assert.equal(
    after.counts.add + after.counts.update + after.counts.extra + after.counts.conflict,
    0
  )
})
