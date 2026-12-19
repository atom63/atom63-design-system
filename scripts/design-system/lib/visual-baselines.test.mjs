import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { identicalBaselines } from './visual-baselines.mjs'

const png = text => new TextEncoder().encode(text)

describe('identicalBaselines', () => {
  it('groups baselines with the same bytes', () => {
    assert.deepEqual(
      identicalBaselines([
        { path: 'b-reverse.png', bytes: png('strip') },
        { path: 'a-playground.png', bytes: png('menu') },
        { path: 'b-paused.png', bytes: png('strip') },
        { path: 'a-open.png', bytes: png('menu open') },
      ]),
      [['b-paused.png', 'b-reverse.png']]
    )
  })

  it('passes baselines that all differ', () => {
    assert.deepEqual(
      identicalBaselines([
        { path: 'a.png', bytes: png('a') },
        { path: 'b.png', bytes: png('b') },
      ]),
      []
    )
  })
})
