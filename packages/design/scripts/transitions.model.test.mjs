/**
 * Model checks over the state machines the component specs write (`behavior.<name>.transitions`).
 * transitions.test.mjs checks how a transition becomes test cases; this file checks, exhaustively
 * for every spec, properties of the machine itself that no single case can show:
 *
 * - one input in one state has one outcome (determinism);
 * - every state a transition names is a state of the spec, and no state both allows and blocks it;
 * - a state that blocks a change stops it by every route (a disabled option can't be chosen by a
 *   click and then chosen by Enter);
 * - a popup that takes focus when it opens (`open-change` with focus `first-focusable`) has a way
 *   back with `open-change`, Escape among them, and every way back but a press outside (which
 *   leaves focus where the pointer went) returns focus to the control that opened it (`origin`).
 *
 * Each property is run against a seeded counterexample too (`counterexamples` below), so a check
 * that stopped finding anything would fail.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { baseState } from '../lib/transitions.mjs'
import { specComponents } from './components.mjs'

const designDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const readSpec = name =>
  JSON.parse(readFileSync(path.join(designDir, 'components', name, 'component.json'), 'utf8'))

const specs = Object.fromEntries(specComponents().map(name => [name, readSpec(name)]))

/** Every transition of a spec, flattened, with where it is written. */
function transitionsOf(spec) {
  const base = baseState(spec)
  return Object.entries(spec.behavior ?? {}).flatMap(([behavior, { transitions = [] }]) =>
    transitions.map((t, index) => ({
      at: `${behavior}/${index}`,
      on: JSON.stringify(t.on, Object.keys(t.on).sort()),
      from: t.from ?? [base],
      to: t.to,
      emits: t.emits ?? null,
      focus: t.focus ?? null,
      blockedBy: [...(t.blockedBy ?? [])].sort(),
    }))
  )
}

/** One input in one state has one outcome. */
export function nondeterminism(spec) {
  const outcomes = new Map()
  const problems = []
  for (const t of transitionsOf(spec))
    for (const state of t.from) {
      const key = `${t.on} in "${state}"`
      const outcome = JSON.stringify([t.to ?? state, t.emits, t.focus])
      const seen = outcomes.get(key)
      if (seen && seen.outcome !== outcome) problems.push(`${key}: ${seen.at} and ${t.at} disagree`)
      else outcomes.set(key, { at: t.at, outcome })
    }
  return problems
}

/** Every state a transition names exists, and none both allows and blocks it. */
export function unknownOrContradictoryStates(spec) {
  const states = new Set(Object.keys(spec.states?.values ?? {}))
  const problems = []
  for (const t of transitionsOf(spec)) {
    for (const state of [...t.from, ...t.blockedBy, ...(t.to ? [t.to] : [])])
      if (!states.has(state)) problems.push(`${t.at}: "${state}" is not a state of the spec`)
    for (const state of t.blockedBy)
      if (t.from.includes(state)) problems.push(`${t.at}: "${state}" both allows and blocks it`)
  }
  return problems
}

/** A state that blocks a change blocks every input that makes it. */
export function partialBlocking(spec) {
  const routes = new Map()
  for (const t of transitionsOf(spec))
    for (const state of t.from) {
      const change = `"${state}" → "${t.to ?? state}" (${t.emits ?? 'silent'})`
      if (!routes.has(change)) routes.set(change, [])
      routes.get(change).push(t)
    }
  const problems = []
  for (const [change, ts] of routes) {
    const blockers = new Set(ts.flatMap(t => t.blockedBy))
    for (const t of ts) {
      const missing = [...blockers].filter(b => !t.blockedBy.includes(b))
      if (missing.length)
        problems.push(`${change} by ${t.on} (${t.at}) is not blocked by ${missing.join(', ')}`)
    }
  }
  return problems
}

/** A popup that takes focus when it opens closes the same way, by Escape too, and gives focus back. */
export function oneWayOverlays(spec) {
  const ts = transitionsOf(spec)
  const problems = []
  const opened = new Map()
  for (const t of ts)
    for (const state of t.from)
      if (t.emits === 'open-change' && t.to && t.to !== state && t.focus === 'first-focusable')
        opened.set(`${state}→${t.to}`, { from: state, to: t.to })
  for (const { from, to } of opened.values()) {
    const back = ts.filter(t => t.from.includes(to) && t.to === from && t.emits === 'open-change')
    if (!back.length) {
      problems.push(`"${to}" is entered from "${from}" but nothing closes it`)
      continue
    }
    if (!back.some(t => JSON.parse(t.on).key === 'Escape'))
      problems.push(`"${to}" can't be closed with Escape`)
    for (const t of back)
      if (JSON.parse(t.on).press !== 'outside' && t.focus !== 'origin')
        problems.push(
          `closing "${to}" by ${t.on} (${t.at}) leaves focus ${JSON.stringify(t.focus)}, not on the control that opened it`
        )
  }
  return problems
}

const properties = {
  'one input in one state has one outcome': nondeterminism,
  'every state a transition names exists, and none both allows and blocks it':
    unknownOrContradictoryStates,
  'a state that blocks a change stops it by every route': partialBlocking,
  'a popup that takes focus closes by Escape too and gives focus back': oneWayOverlays,
}

/** A spec each property must reject, so a check that finds nothing can't pass unnoticed. */
const counterexamples = {
  'one input in one state has one outcome': {
    states: { precedence: ['open', 'closed'], values: { open: {}, closed: {} } },
    behavior: {
      a: { transitions: [{ on: { key: 'Enter' }, to: 'open', emits: 'open-change' }] },
      b: { transitions: [{ on: { key: 'Enter' }, emits: 'action' }] },
    },
  },
  'every state a transition names exists, and none both allows and blocks it': {
    states: { precedence: ['disabled', 'rest'], values: { disabled: {}, rest: {} } },
    behavior: {
      a: {
        transitions: [
          { on: { press: 'root' }, from: ['rest', 'disabled'], blockedBy: ['disabled'], to: 'on' },
        ],
      },
    },
  },
  // Select before this check: a disabled trigger blocked a click but not ArrowDown.
  'a state that blocks a change stops it by every route': {
    states: {
      precedence: ['disabled', 'open', 'closed'],
      values: { disabled: {}, open: {}, closed: {} },
    },
    behavior: {
      open: {
        transitions: [
          { on: { press: 'root' }, blockedBy: ['disabled'], to: 'open', emits: 'open-change' },
          { on: { key: 'ArrowDown', part: 'root' }, to: 'open', emits: 'open-change' },
          { on: { key: 'Escape' }, from: ['open'], to: 'closed', emits: 'open-change' },
        ],
      },
    },
  },
  'a popup that takes focus closes by Escape too and gives focus back': {
    states: { precedence: ['open', 'closed'], values: { open: {}, closed: {} } },
    behavior: {
      open: {
        transitions: [
          { on: { press: 'trigger' }, to: 'open', emits: 'open-change', focus: 'first-focusable' },
          { on: { press: 'close' }, from: ['open'], to: 'closed', emits: 'open-change' },
        ],
      },
    },
  },
}

for (const [name, check] of Object.entries(properties)) {
  test(`spec state machines: ${name}`, () => {
    const problems = Object.entries(specs).flatMap(([component, spec]) =>
      check(spec).map(problem => `${component}: ${problem}`)
    )
    assert.deepEqual(problems, [])
  })

  test(`spec state machines: ${name} (rejects its counterexample)`, () => {
    assert.notDeepEqual(check(counterexamples[name]), [])
  })
}

test('spec state machines: the checks cover every spec that writes transitions', () => {
  const withTransitions = Object.entries(specs).filter(([, spec]) => transitionsOf(spec).length)
  assert.ok(withTransitions.length >= 19, `${withTransitions.length} specs write transitions`)
})
