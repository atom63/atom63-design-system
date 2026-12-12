import assert from 'node:assert/strict'
import { test } from 'node:test'

import { baseState, transitionCases } from '../lib/transitions.mjs'

const spec = {
  states: { precedence: ['disabled', 'open', 'closed'] },
  behavior: {
    disclose: {
      transitions: [
        { on: { press: 'trigger' }, blockedBy: ['disabled'], to: 'open', emits: 'open-change' },
        { on: { key: 'Escape' }, from: ['open'], to: 'closed', focus: 'origin' },
      ],
    },
    name: {},
  },
}

test('a transition with no `from` applies in the base state, the last in the precedence', () => {
  assert.equal(baseState(spec), 'closed')
  const [first] = transitionCases({ thing: spec })
  assert.deepEqual(first, {
    id: 'thing/disclose/0/closed',
    component: 'thing',
    behavior: 'disclose',
    on: { press: 'trigger' },
    state: 'closed',
    expect: { state: 'open', emits: 'open-change', focus: null },
  })
})

test('each blocking state is a case of its own, and a case without `to` keeps its state', () => {
  const cases = transitionCases({ thing: spec })
  assert.deepEqual(
    cases.map(c => c.id),
    ['thing/disclose/0/closed', 'thing/disclose/0/disabled', 'thing/disclose/1/open']
  )
  assert.equal(cases[1].blocked, true)
  assert.equal(cases[1].expect, undefined)
  assert.deepEqual(cases[2].expect, { state: 'closed', emits: null, focus: 'origin' })
})
