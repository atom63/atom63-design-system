import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  completenessProblems,
  componentProblems,
  crossRendererProjection,
  tokenIndex,
} from './components.mjs'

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

test('usage that names a component with no spec fails', () => {
  reports(
    problemsOf(spec => {
      spec.usage.related = ['toggle', 'buton']
    }),
    'related component "buton", which has no spec'
  )
  reports(
    problemsOf(spec => {
      spec.usage.related = ['toggle', 'button']
    }),
    'usage lists itself as related'
  )
})

test('usage that gives a line for a value the contract does not list fails', () => {
  reports(
    problemsOf(spec => {
      spec.usage.axes.variant.shiny = 'A variant the contract never had.'
    }),
    'usage gives a line for variant "shiny", which the contract does not list'
  )
})

test('a spec without usage fails its schema', () => {
  reports(
    problemsOf(spec => {
      delete spec.usage
    }),
    "must have required property 'usage'"
  )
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

test('precedence must match how the recipe resolves overlapping states', () => {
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
    'recipe rule 8 (loading) wins over rule 5 (disabled)'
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

test('a spec carries its contract, and leaves the projected cross-renderer fields to the spec', () => {
  reports(
    problemsOf(spec => delete spec.contract),
    "must have required property 'contract'"
  )
  reports(
    problemsOf(spec => (spec.contract.crossRenderer.intent = 'Written twice.')),
    'boolean schema is false at /contract/crossRenderer/intent'
  )
})

const specOf = name =>
  JSON.parse(
    readFileSync(path.join(root, `packages/design/components/${name}/component.json`), 'utf8')
  )
const problemsOfSpec = (name, edit, options = {}) => {
  const spec = specOf(name)
  edit(spec)
  return componentProblems(name, { spec, tokens, ...options })
}

test('without a recipe binding, the component stylesheet decides none and deferred motion', () => {
  reports(
    problemsOfSpec('card', spec => (spec.motion = 'none'), { unbound: true }),
    'motion is "none", but packages/ui-react/src/components/card/card.css animates'
  )
  // Toaster's own stylesheet does not animate (Sonner's does): deferring its motion defers nothing.
  reports(
    problemsOfSpec(
      'toaster',
      spec => {
        spec.motion = 'deferred'
        delete spec.motionDrawnBy
      },
      { unbound: true }
    ),
    'motion is "deferred", but packages/ui-react/src/components/toaster/toaster.css does not animate'
  )
})

test("a library's stylesheet can draw the motion, and is held to it", () => {
  assert.deepEqual(componentProblems('toaster', { tokens }), [])
  reports(
    problemsOfSpec('toaster', spec => delete spec.motionDrawnBy),
    'has motion, but toaster.css does not animate'
  )
  reports(
    problemsOfSpec(
      'toaster',
      spec => (spec.motion['toast-enter-exit'].duration = { dim: [450, 'ms'] })
    ),
    'motion "toast-enter-exit" value 450ms is not what sonner/dist/styles.css draws'
  )
})

test('required variants stand in for required states in the contract block', () => {
  const spec = specOf('switch')
  spec.requiredVariants = ['neutral', 'primary']
  assert.deepEqual(crossRendererProjection('switch', {}, spec).requiredStates, [
    'neutral',
    'primary',
  ])
})

test('a deferred motion keeps the motion its contract already describes', () => {
  const spec = specOf('toaster')
  spec.motion = 'deferred'
  const current = JSON.parse(
    readFileSync(
      path.join(root, 'packages/ui-foundation/contracts/components/toaster.json'),
      'utf8'
    )
  ).crossRenderer
  assert.deepEqual(crossRendererProjection('toaster', current, spec).motion, current.motion)
})

test('a composed component draws its recipe states with the recipe it composes', () => {
  assert.deepEqual(componentProblems('search-field', { tokens }), [])
  reports(
    problemsOfSpec('search-field', spec => (spec.states.values.query.drawn = 'recipe')),
    `state "query" is drawn by the recipe, but neither input's recipe nor its own draws it`
  )
  reports(
    problemsOfSpec('search-field', spec => (spec.states.values.disabled.drawn = 'structure')),
    `state "disabled" is drawn by input's recipe, so it is drawn "recipe", not "structure"`
  )
  reports(
    problemsOfSpec('search-field', spec => (spec.composes = 'no-such-component')),
    'composes "no-such-component", which has no recipe'
  )
})

test('a transition names only states and parts the spec has', () => {
  reports(
    problemsOfSpec('dialog', spec => (spec.behavior.dismiss.transitions[0].to = 'gone')),
    'behavior "dismiss" transition 0 names unknown state "gone"'
  )
  reports(
    problemsOfSpec(
      'dialog',
      spec => (spec.behavior.dismiss.transitions[1].on = { press: 'scrim' })
    ),
    'behavior "dismiss" transition 1 names part "scrim", which has no role in anatomy'
  )
  reports(
    problemsOfSpec('button', spec => (spec.behavior.activate.transitions[0].from = ['disabled'])),
    'behavior "activate" transition 0 both applies in and is blocked by "disabled"'
  )
})
