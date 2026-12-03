import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

import { AtomError } from './core.mjs'
import { decodePng, measureInk, nearestStep, spacing } from './ink.mjs'

const fixture = fileURLToPath(new URL('../test/fixtures/ink-rows@2x.png', import.meta.url))

describe('ink spacing', () => {
  it('decodes a PNG written with every row filter', () => {
    const image = decodePng(readFileSync(fixture))
    assert.equal(image.width, 60)
    assert.equal(image.height, 130)
    assert.equal(image.channels, 3)
    // A pixel inside the first bar (row 20, column 10) is the bar's grey.
    const at = (20 * 60 + 10) * 3
    assert.deepEqual([...image.pixels.subarray(at, at + 3)], [20, 20, 20])
  })

  it('measures ink to ink in CSS px and bridges the dot of an i', () => {
    const result = measureInk(decodePng(readFileSync(fixture)), { scale: 2 })
    assert.deepEqual(
      result.bands.map(band => [band.start, band.end]),
      [
        [8, 16],
        [24, 32],
        [56, 57],
        [59.5, 60.5],
      ]
    )
    assert.deepEqual(
      result.gaps.map(gap => [gap.gap, gap.step, gap.onLadder]),
      [
        [8, 8, true],
        [24, 24, true],
        [2.5, 4, true],
      ]
    )
    assert.deepEqual(result.edges, { before: 8, after: 4.5 })
    assert.equal(result.offLadder, 0)
  })

  it('measures columns along x', () => {
    const result = measureInk(decodePng(readFileSync(fixture)), { axis: 'x', scale: 2 })
    assert.deepEqual(result.edges, { before: 4, after: 4 })
    assert.equal(result.bands.length, 1)
  })

  it('flags a gap more than 2px from its nearest step', () => {
    assert.deepEqual(nearestStep(17.5), { step: 16, onLadder: true })
    assert.deepEqual(nearestStep(11), { step: 8, onLadder: false })
    assert.deepEqual(nearestStep(20), { step: 16, onLadder: false })
  })

  it('refuses a file that is not a PNG', () => {
    assert.throws(
      () => spacing(fileURLToPath(import.meta.url)),
      error => error instanceof AtomError && error.code === 'spacing.unreadable_image'
    )
  })
})
