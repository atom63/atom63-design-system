import assert from 'node:assert/strict'
import { test } from 'node:test'

import { applies, cellIn, declarations, holding, weight } from '../lib/recipe.mjs'
import { cellsOf, cellTable } from './recipe-values.mjs'

const cell = { variant: 'primary', size: 'md', shape: 'default', tone: 'neutral', states: ['rest'] }

test('a rule applies when its part, axes, states and except all hold', () => {
  assert.ok(applies({ when: { variant: ['ghost', 'primary'] } }, cell))
  assert.ok(!applies({ when: { variant: 'ghost' } }, cell))
  assert.ok(!applies({ part: 'label', when: {} }, cell))
  const disabled = { ...cell, states: ['disabled'] }
  assert.ok(applies({ when: { state: ['hover', 'disabled'] } }, disabled))
  assert.ok(
    !applies(
      { when: { state: 'disabled', except: { state: 'loading' } } },
      {
        ...cell,
        states: ['loading', 'disabled'],
      }
    )
  )
})

test('more conditions win, then the later rule', () => {
  const recipe = {
    component: 'button',
    rules: [
      {
        when: { variant: 'primary', state: 'disabled' },
        slots: { background: { keyword: 'none' } },
      },
      { when: { variant: 'primary' }, slots: { background: { keyword: 'transparent' } } },
      { when: { variant: 'primary' }, slots: { foreground: { keyword: 'white' } } },
      { when: { variant: 'primary' }, slots: { foreground: { keyword: 'black' } } },
    ],
  }
  assert.equal(weight(recipe.rules[0]), 2)
  const { slots } = declarations(recipe, { ...cell, states: ['disabled'] })
  assert.deepEqual(slots.background, { keyword: 'none' })
  assert.deepEqual(slots.foreground, { keyword: 'black' })
})

test('a state brings the states it implies', () => {
  const spec = { states: { values: { loading: { implies: ['disabled'] } } } }
  assert.deepEqual(holding(['loading'], spec), ['loading', 'disabled'])
  assert.deepEqual(holding([], spec), ['rest'])
})

test('the cell table round-trips through its diffs', () => {
  const table = cellTable('button')
  const ids = [...cellsOf('button').keys()]
  assert.equal(table.base, ids[0])
  const hover = cellIn(table, 'primary/md/default/neutral/-/hover', table.looks[0])
  const rest = cellIn(table, 'primary/md/default/neutral/-/rest', table.looks[0])
  assert.notEqual(hover.root['property:background-color'], rest.root['property:background-color'])
  assert.equal(hover.root['slot:height'], rest.root['slot:height'])
})

test('the cell table carries every token the recipe reads directly', () => {
  const table = cellTable('button')
  assert.ok('--a63-action-primary' in table.tokens)
  for (const name of Object.keys(table.tokens)) assert.match(name, /^--[a-z]/)
})

test('the cell table carries the tokens each viewport step changes, for its cells at that step', () => {
  // A renderer without the token cascade evaluates a `…@md` cell from these: Drawer's title
  // steps up the type scale at md.
  const table = cellTable('drawer')
  const font = '--typography-xl-font-size'
  assert.ok(font in table.tokens)
  assert.notEqual(table.viewports.md[font], table.tokens[font])
  for (const [step, tokens] of Object.entries(table.viewports)) {
    assert.ok(
      Object.keys(table.cells).some(id => id.endsWith(`@${step}`)),
      step
    )
    for (const name of Object.keys(tokens)) assert.ok(name in table.tokens, name)
  }
  assert.equal(cellTable('button').viewports, undefined)
})

test('an axis value that sets a system environment computes its cells in that environment', () => {
  // WidgetStateFeedback's compact density is the system's compact density on its root, so its
  // spacing tokens shrink there: the cells and the table's environment block both say so.
  const table = cellTable('widget-state-feedback')
  const { attributes, tokens } = table.environments['density=compact']
  assert.deepEqual(attributes, { 'data-a63-density': 'compact' })
  const space = '--a63-space-2'
  assert.ok(space in tokens)
  assert.notEqual(tokens[space], table.tokens[space])
  assert.equal(table.cells['compact/loading/rest'].root['property:gap'], tokens[space])
  assert.equal(cellTable('button').environments, undefined)
})

test('a custom property a caller may set reads its default from the recipe', () => {
  // Sidebar's --sidebar-* aliases: the web declares them on the wrapper, outside the root, and
  // the cells read the default the recipe gives them, in every look.
  const table = cellTable('sidebar')
  for (const alias of ['--sidebar-bg', '--sidebar-accent', '--sidebar-border', '--sidebar-ring'])
    assert.equal([table.tokens[alias]].flat().filter(v => v === null).length, 0, alias)
  // The menu-button's hover ring on an outline row is the accent plate, in each look.
  const hover = 'sidebar/left/document/sidebar/outline/md/neutral/md/md/neutral/hover'
  assert.ok(table.cells[hover]['menu-button']['property:box-shadow'])
  assert.ok(!Object.values(table.unevaluable).some(reason => /--sidebar-/.test(reason)))
})

test('any axis a rule names counts, not only the four Button has', () => {
  const vertical = { orientation: 'vertical', states: ['rest'] }
  assert.ok(applies({ when: { orientation: 'vertical' } }, vertical))
  assert.ok(!applies({ when: { orientation: 'horizontal' } }, vertical))
  assert.equal(weight({ when: { orientation: 'vertical', mode: 'range', state: 'hover' } }), 3)
})

test('a variable only hand-written CSS sets is unevaluable, not its fallback', () => {
  const { unevaluable } = cellTable('dialog')
  assert.equal(
    unevaluable['root property:backdrop-filter'],
    '--a63-overlay-backdrop is set only in native CSS'
  )
})

test('a value a rule names with a state, and no primary value, is drawn in every state', () => {
  const ids = [...cellsOf('destination-link').keys()]
  for (const state of ['rest', 'hover', 'focus-visible'])
    assert.ok(ids.includes(`plain/muted/${state}`), `plain/muted/${state}`)
})

test('a value one rule names alone is drawn on the default primary value too', () => {
  const ids = [...cellsOf('steps').keys()]
  for (const id of ['segments/neutral/done/rest', 'labelled/neutral/done/rest'])
    assert.ok(ids.includes(id), id)
})

test('a recipe draws its cells at the steps it lists, where only its tokens change', () => {
  const table = cellTable('page-layout')
  const below = cell => table.cells[cell].section['property:padding-block-end']
  assert.equal(below('8/all/generous/flush/on/rest'), '80px')
  assert.equal(below('8/all/generous/flush/on/rest@sm'), '112px')
  assert.equal(below('8/all/generous/flush/on/rest@md'), '128px')
  assert.equal(below('8/all/loose/flush/on/rest@md'), '80px')
})
