import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import Ajv2020 from 'ajv/dist/2020.js'

import { targets, validate } from './generate.mjs'

const designDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const root = path.resolve(designDir, '../..')
const read = file => readFileSync(path.join(root, file), 'utf8')
const policiesTarget = targets.find(target => target.source === 'policies/composition.json')
const { policies } = JSON.parse(read('packages/design/policies/composition.json'))

/** The names each kind of check can point at, read from where those checks live. */
const known = {
  lint: new Set(
    [...read('packages/eslint-plugin/src/index.mjs').matchAll(/^ {2}'([a-z-]+)': /gm)].map(
      ([, name]) => name
    )
  ),
  runtime: new Set(
    [
      ...read('apps/storybook/craft/rules.ts')
        .match(/CRAFT_RULES = \[([^\]]*)\]/)[1]
        .matchAll(/'([a-z-]+)'/g),
    ].map(([, name]) => name)
  ),
  rubric: new Set(
    JSON.parse(read('packages/design/rubric/craft-rubric.json')).criteria.map(({ id }) => id)
  ),
}
const agentRules = new Set(
  JSON.parse(read('packages/design/rules/agent-rules.json')).rules.map(({ id }) => id)
)

test('the sources the checks live in were read', () => {
  assert.ok(known.lint.has('single-primary'))
  assert.ok(known.runtime.has('target-size'))
  assert.ok(known.rubric.has('hierarchy'))
})

test('every policy names an agent rule that exists', () => {
  for (const policy of policies) {
    if (policy.agentRule === undefined) continue
    assert.ok(agentRules.has(policy.agentRule), `${policy.id}: no agent rule ${policy.agentRule}`)
  }
})

test('a check exists exactly when it is not marked planned', () => {
  for (const policy of policies) {
    for (const check of policy.checks) {
      const exists = known[check.kind].has(check.name)
      const at = `${policy.id}: ${check.kind} check ${check.name}`
      if (check.planned) assert.ok(!exists, `${at} exists now; drop \`planned\``)
      else assert.ok(exists, `${at} does not exist`)
    }
  }
})

test('policy ids are unique', () => {
  const ids = policies.map(({ id }) => id)
  assert.equal(new Set(ids).size, ids.length)
})

test('the schema rejects a policy with no check or an unknown kind', () => {
  const base = { id: 'probe', scope: 'view', budget: 'One.' }
  const problemsFor = policy => validate(policiesTarget, { policies: [policy] }).problems
  assert.deepEqual(problemsFor({ ...base, checks: [{ kind: 'lint', name: 'x' }] }), [])
  assert.notDeepEqual(problemsFor({ ...base, checks: [] }), [])
  assert.notDeepEqual(problemsFor({ ...base, checks: [{ kind: 'figma', name: 'x' }] }), [])
  assert.notDeepEqual(
    problemsFor({ ...base, scope: 'page', checks: [{ kind: 'lint', name: 'x' }] }),
    []
  )
})

test("the container steps are the widths Tailwind's container queries break at", () => {
  const source = JSON.parse(read('packages/design/policies/containers.json'))
  const check = new Ajv2020({ allErrors: true }).compile(
    JSON.parse(read('packages/design/schema/containers.schema.json'))
  )
  assert.ok(check(source), JSON.stringify(check.errors))
  const tailwind = Object.fromEntries(
    [
      ...read('node_modules/tailwindcss/theme.css').matchAll(/--container-([a-z0-9]+): ([^;]+);/g),
    ].map(([, id, min]) => [id, min])
  )
  assert.deepEqual(Object.fromEntries(source.steps.map(({ id, min }) => [id, min])), tailwind)
})

test('the viewport steps are the widths the type scale and Tailwind break at', () => {
  const source = JSON.parse(read('packages/design/policies/viewports.json'))
  const check = new Ajv2020({ allErrors: true }).compile(
    JSON.parse(read('packages/design/schema/viewports.schema.json'))
  )
  assert.ok(check(source), JSON.stringify(check.errors))
  const { steps } = source
  const tailwind = Object.fromEntries(
    [
      ...read('packages/styles/src/tailwind/theme.css').matchAll(
        /--breakpoint-([a-z0-9]+): ([^;]+);/g
      ),
    ].map(([, id, min]) => [id, min])
  )
  assert.deepEqual(Object.fromEntries(steps.map(({ id, min }) => [id, min])), tailwind)
  const typography = JSON.parse(read('packages/design/tokens/foundation/typography.resolver.json'))
    .$extensions['io.atom63.css'].emit
  for (const { context, atRule } of typography.filter(emit => emit.atRule))
    assert.equal(atRule, `@media (min-width: ${tailwind[context]})`, `type step ${context}`)
})
