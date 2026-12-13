import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  conformanceMatrix,
  conformanceProblems,
  renderersFile,
  renderersProblems,
} from './conformance.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const source = () => JSON.parse(readFileSync(path.join(root, renderersFile), 'utf8'))
const matrixWith = edit => {
  const { renderers } = source()
  edit(renderers)
  return conformanceMatrix({ renderers })
}

test('the renderers source passes its schema and the matrix has no gap on a required renderer', () => {
  assert.deepEqual(renderersProblems(), [])
  assert.deepEqual(conformanceProblems(), [])
})

test('the web proves every Button outcome and its golden cells', () => {
  const react = conformanceMatrix().components.button.react
  assert.equal(react.cells.status, 'checked')
  assert.ok(Object.values(react.outcomes).every(status => status === 'tested'))
})

test('a required renderer with an untested outcome fails', () => {
  const matrix = matrixWith(renderers => (renderers.rune.required = true))
  const problems = conformanceProblems(matrix)
  assert.ok(
    problems.some(p => p.includes('button on rune: outcome "action-fires-once" has no test'))
  )
})

test('a record made against other cells is stale', () => {
  const matrix = matrixWith(
    renderers => (renderers.rune.cells.button.passed.cellsSha256 = '0'.repeat(64))
  )
  assert.equal(matrix.components.button.rune.cells.status, 'stale')
  assert.deepEqual(conformanceProblems(matrix), [])
  const required = matrixWith(renderers => {
    renderers.rune.required = true
    renderers.rune.cells.button.passed.cellsSha256 = '0'.repeat(64)
  })
  assert.ok(conformanceProblems(required).some(p => p.includes('golden cells are stale')))
})

test('a cells check this repository does not hold is broken, required or not', () => {
  const matrix = matrixWith(renderers => {
    renderers.react.required = false
    renderers.react.cells.button.name = 'no such test'
  })
  assert.equal(matrix.components.button.react.cells.status, 'broken')
  assert.ok(conformanceProblems(matrix).some(p => p.includes('is not in this repository')))
})

test('a renderer outside the vocabulary fails the schema', () => {
  const renderers = source()
  renderers.renderers.flutter = renderers.renderers.react
  assert.ok(renderersProblems(renderers).length > 0)
})

test('a composed component is held to the golden cells of the one it composes', () => {
  const react = conformanceMatrix().components['search-field'].react
  assert.equal(react.cells.status, 'checked')
  assert.equal(react.cells.composes, 'input')
  assert.match(react.cells.check, /input\.browser\.test\.ts/)
})

test('every renderer proves the transitions; a record made against other cases is stale', () => {
  const matrix = conformanceMatrix()
  assert.equal(matrix.components.toaster.react.transitions.status, 'checked')
  assert.equal(matrix.components.toaster.rune.transitions.status, 'passed')
  assert.equal(matrix.components.badge.react.transitions, undefined)
  const stale = matrixWith(
    renderers => (renderers.rune.transitions.passed.transitionsSha256 = '0'.repeat(64))
  )
  assert.equal(stale.components.dialog.rune.transitions.status, 'stale')
  assert.deepEqual(conformanceProblems(stale), [])
  const broken = matrixWith(renderers => (renderers.react.transitions.name = 'no such block'))
  assert.ok(conformanceProblems(broken).some(p => p.includes('transitions check')))
})
