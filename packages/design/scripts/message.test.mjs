// Message's visual outcomes, read from its golden cells. The cells are what the reference
// interpreter computes from the recipe, and the styles package's recipe-cells browser test holds
// Chromium to every one of them, so an outcome that holds here holds on screen.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const designDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const golden = JSON.parse(
  readFileSync(path.join(designDir, 'generated/message.cells.json'), 'utf8')
)

/** A cell's values: the base cell with the cell's own differences on top. */
const cell = id => {
  const merged = {}
  for (const source of [golden.cells[golden.base], golden.cells[id]])
    for (const [part, values] of Object.entries(source))
      merged[part] = { ...merged[part], ...values }
  return merged
}
const positions = ['single', 'first', 'middle', 'last']
const radius = cell(golden.base).root['slot:radius']
const joined = cell(golden.base).root['slot:joined-radius']

test('direction sets the side and the fill of the bubble', () => {
  for (const position of positions) {
    const incoming = cell(`incoming/${position}/rest`).bubble
    const outgoing = cell(`outgoing/${position}/rest`).bubble
    assert.deepEqual(incoming['property:background-color'], golden.tokens['--a63-surface-muted'])
    assert.deepEqual(outgoing['property:background-color'], golden.tokens['--a63-action-primary'])
    assert.notDeepEqual(
      incoming['property:background-color'],
      outgoing['property:background-color']
    )
    // The far side of the bubble keeps its full rounding; only the sender's side joins or tails.
    for (const corner of ['start-end', 'end-end'])
      assert.deepEqual(incoming[`property:border-${corner}-radius`], radius, `incoming ${position}`)
    for (const corner of ['start-start', 'end-start'])
      assert.deepEqual(outgoing[`property:border-${corner}-radius`], radius, `outgoing ${position}`)
  }
})

test('a run joins at the corners its messages share, and the last one carries the tail', () => {
  for (const [direction, side] of [
    ['incoming', 'start'],
    ['outgoing', 'end'],
  ])
    for (const position of positions) {
      const bubble = cell(`${direction}/${position}/rest`).bubble
      const top = bubble[`property:border-start-${side}-radius`]
      const bottom = bubble[`property:border-end-${side}-radius`]
      const above = position === 'middle' || position === 'last'
      const below = position === 'first' || position === 'middle'
      assert.deepEqual(top, above ? joined : radius, `${direction} ${position}, top corner`)
      assert.deepEqual(bottom, below ? joined : '0', `${direction} ${position}, bottom corner`)
    }
})
