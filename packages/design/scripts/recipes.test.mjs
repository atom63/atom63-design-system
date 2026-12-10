import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { recipeProblems, renderRecipes, selectorOf } from './recipes.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const button = JSON.parse(
  readFileSync(path.join(root, 'packages/design/components/button/recipe.json'), 'utf8')
)
const binding = JSON.parse(
  readFileSync(
    path.join(root, 'packages/ui-react/src/components/button/button.binding.json'),
    'utf8'
  )
)

test('the Button recipe is valid and prints', () => {
  assert.deepEqual(recipeProblems(button, 'button'), [])
  for (const { css, problems } of renderRecipes()) {
    assert.deepEqual(problems, [])
    assert.match(css, /^\/\*\n \* GENERATED/)
  }
})

test('a value the contract lacks is a problem', () => {
  const recipe = {
    ...button,
    rules: [{ when: { variant: 'sparkle', state: 'hovered' }, slots: { bg: { keyword: 'none' } } }],
  }
  const problems = recipeProblems(recipe, 'button')
  assert.ok(problems.some(p => p.includes('variant "sparkle"')))
  assert.ok(problems.some(p => p.includes('state "hovered"')))
})

test('selectors expand axes, then states and their alternatives, then except and the part', () => {
  const selector = selectorOf(
    {
      part: 'label',
      when: { variant: ['ghost', 'link'], state: 'disabled', except: { state: 'loading' } },
    },
    binding
  )
  assert.equal(
    selector,
    [
      ".a63-Button[data-variant='ghost']:disabled:where(:not([data-loading])) .a63-Button-label",
      ".a63-Button[data-variant='ghost'][data-disabled]:where(:not([data-loading])) .a63-Button-label",
      ".a63-Button[data-variant='link']:disabled:where(:not([data-loading])) .a63-Button-label",
      ".a63-Button[data-variant='link'][data-disabled]:where(:not([data-loading])) .a63-Button-label",
    ].join(',\n')
  )
})
