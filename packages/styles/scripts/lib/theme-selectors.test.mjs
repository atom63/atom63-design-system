// A browser files a rule under a class, attribute or tag of the element it styles, and tries a rule
// that has none on every element of the page. A theme rule that ended in a list of scopes
// (`[data-a63-theme='aqua'] :is([data-a63-brand], .dark):not(…)`) was tried everywhere, which made
// a page of one theme 25 times slower to style in WebKit.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import postcss from 'postcss'
import selectorParser from 'postcss-selector-parser'

const themes = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src/themes')

/** Whether the element a selector styles names a class, id, attribute or tag, or a list of one does. */
function isIndexed({ nodes }) {
  const styled = nodes.slice(nodes.findLastIndex(({ type }) => type === 'combinator') + 1)
  return styled.some(
    ({ type, value, nodes: branches }) =>
      ['class', 'id', 'attribute', 'tag'].includes(type) ||
      value === ':root' ||
      (/^:(?:is|where)$/.test(value) && branches.length === 1 && isIndexed(branches[0]))
  )
}

/** The selectors a browser has to try on every element. */
function unindexed(css) {
  const found = []
  postcss.parse(css).walkRules(rule => {
    if (/keyframes$/i.test(rule.parent.name ?? '')) return
    for (const selector of selectorParser().astSync(rule.selector).nodes) {
      if (!isIndexed(selector)) found.push(String(selector).replace(/\s+/g, ' ').trim())
    }
  })
  return found
}

test('finds a rule that ends in a list', () => {
  assert.deepEqual(unindexed('.x :is(.a, [b]):not(.c *) {} .x .a:not(.c *) {} :root {}'), [
    '.x :is(.a, [b]):not(.c *)',
  ])
})

test('every theme rule names a class or attribute of the element it styles', () => {
  const files = readdirSync(themes).filter(name => name.endsWith('.css'))
  assert.ok(files.length > 0)
  const found = files.flatMap(name =>
    unindexed(readFileSync(path.join(themes, name), 'utf8')).map(selector => `${name}: ${selector}`)
  )
  assert.deepEqual(found, [])
})
