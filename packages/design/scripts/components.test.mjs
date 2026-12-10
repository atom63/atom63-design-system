import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { completenessProblems, componentProblems, tokenIndex } from './components.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const button = () =>
  JSON.parse(
    readFileSync(path.join(root, 'packages/design/components/button/component.json'), 'utf8')
  )
const tokens = tokenIndex()
const problemsOf = edit => {
  const spec = button()
  edit(spec)
  return componentProblems('button', { spec, tokens })
}
const reports = (problems, text) =>
  assert.ok(
    problems.some(problem => problem.includes(text)),
    `expected a problem naming "${text}", got:\n${problems.join('\n')}`
  )

test('every spec is complete', () => {
  assert.deepEqual(completenessProblems().problems, [])
})

test('a contract state the spec leaves out fails', () => {
  reports(
    problemsOf(spec => {
      delete spec.states.values.hover
      spec.states.precedence = spec.states.precedence.filter(state => state !== 'hover')
    }),
    'state "hover" from the contract is missing'
  )
})

test('a state drawn by the recipe needs a recipe cell, and one with cells must say so', () => {
  reports(
    problemsOf(spec => (spec.states.values.hover.drawn = 'structure')),
    'state "hover" has recipe rules'
  )
  reports(
    problemsOf(spec => (spec.states.values.rest.drawn = 'recipe')),
    'state "rest" is drawn by the recipe, but no recipe rule'
  )
})

test('precedence must match the order the recipe resolves overlapping states in', () => {
  reports(
    problemsOf(
      spec => (spec.states.precedence = ['disabled', 'loading', ...spec.states.precedence.slice(2)])
    ),
    'state "loading" implies "disabled"'
  )
  reports(
    problemsOf(spec => {
      spec.states.values.loading.implies = []
      spec.states.precedence = ['disabled', 'loading', ...spec.states.precedence.slice(2)]
    }),
    'recipe rule 7 (loading) comes after rule 4 (disabled)'
  )
})

test('a part the recipe draws needs a role', () => {
  reports(
    problemsOf(spec => delete spec.anatomy.label),
    'recipe part "label" has no role in anatomy'
  )
})

test('an outcome needs a behaviour and a test that exists', () => {
  reports(
    problemsOf(spec => (spec.behavior.name.outcomes = ['action-fires-once'])),
    'outcome "exposes-label" belongs to no behavior'
  )
  reports(
    problemsOf(spec => (spec.outcomes['exposes-label'].tests[0].name = 'a test nobody wrote')),
    'names a test "a test nobody wrote"'
  )
})

test('motion must be what the web stylesheet draws, and none only where nothing animates', () => {
  reports(
    problemsOf(spec => (spec.motion = 'none')),
    'motion is "none", but button.css animates'
  )
  reports(
    problemsOf(
      spec => (spec.motion['press-feedback'].easing = { ref: 'a63.motion.ease.emphasized' })
    ),
    'never draws with'
  )
  reports(
    problemsOf(spec => (spec.motion['loading-spinner'].duration = { dim: [900, 'ms'] })),
    'value 900ms is not what button.css draws'
  )
})

test('the contract cross-renderer block follows the spec', () => {
  reports(
    problemsOf(spec => (spec.intent = 'Something else that a button might be for.')),
    'crossRenderer differs from this spec'
  )
})
