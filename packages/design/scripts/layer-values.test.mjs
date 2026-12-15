import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { cellComponents } from './recipe-values.mjs'

const read = file =>
  JSON.parse(readFileSync(new URL(`../generated/${file}`, import.meta.url), 'utf8'))

test('every layered token a cells table leaves unevaluated has a tree or value in each look', () => {
  for (const name of cellComponents) {
    const cells = read(`${name}.cells.json`)
    const layers = read(`${name}.layers.json`)
    assert.deepEqual(layers.looks, cells.looks, `${name}: the layers follow the cells' looks`)
    for (const key of Object.keys(cells.unevaluable).filter(k => k.startsWith('token '))) {
      const token = key.slice('token '.length)
      assert.ok(
        token in layers.tokens || token in layers.values,
        `${name}: ${token} is unevaluated in the cells and missing from the layers`
      )
    }
    for (const [token, { source, trees }] of Object.entries(layers.tokens)) {
      assert.ok(['dtcg', 'native-css'].includes(source), `${name}: ${token} source ${source}`)
      assert.equal(trees.length, cells.looks.length, `${name}: ${token} has one tree per look`)
    }
    for (const [token, values] of Object.entries(layers.values))
      assert.equal(values.length, cells.looks.length, `${name}: ${token} has one value per look`)
  }
})
