import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { render, targets, validate } from './generate.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const [rulesTarget, rubricTarget] = targets

test('every committed output matches what its source generates', async () => {
  for (const target of targets) {
    const { data, problems } = validate(target)
    assert.deepEqual(problems, [])
    const committed = readFileSync(path.join(root, target.output), 'utf8')
    assert.equal(committed, await render(target, data), target.output)
  }
})

test('a rule names exactly one way it is enforced', () => {
  const base = { id: 'probe', rule: 'Do the thing.', why: 'Because.' }
  const problemsFor = rule => validate(rulesTarget, { rules: [rule] }).problems
  assert.deepEqual(problemsFor({ ...base, check: 'raw-color' }), [])
  assert.deepEqual(problemsFor({ ...base, check: ['raw-color', 'unknown-token'] }), [])
  assert.notDeepEqual(problemsFor(base), [], 'a rule with no enforcement')
  assert.notDeepEqual(
    problemsFor({ ...base, check: 'raw-color', unchecked: 'judgement.' }),
    [],
    'a rule with two enforcements'
  )
  assert.notDeepEqual(problemsFor({ ...base, check: 'raw-color', note: 'x' }), [], 'an unknown key')
  assert.notDeepEqual(problemsFor({ ...base, id: 'Not Kebab', checkedBy: 'x.' }), [], 'a bad id')
})

test('a craft criterion describes all three scores', () => {
  const criterion = {
    id: 'probe',
    name: 'Probe',
    definition: 'Asks something.',
    levels: { 1: 'Bad.', 2: 'Fair.', 3: 'Good.' },
    automated: ['Nothing.'],
    judged: 'Everything.',
  }
  const problemsFor = (c, passMinScore = 2) =>
    validate(rubricTarget, { passMinScore, criteria: [c] }).problems
  assert.deepEqual(problemsFor(criterion), [])
  assert.notDeepEqual(problemsFor({ ...criterion, levels: { 1: 'Bad.', 3: 'Good.' } }), [])
  assert.notDeepEqual(problemsFor({ ...criterion, automated: [] }), [])
  assert.notDeepEqual(problemsFor(criterion, 4), [], 'a pass score off the scale')
})
