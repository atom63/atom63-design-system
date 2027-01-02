// On a touchscreen a tap leaves :hover on what it touched, so a hover colour outside
// `@media (hover: hover)` stays on the last thing tapped. The recipe generator adds the query to a
// recipe's hover; this reads the published stylesheets, so it holds the hand-written ones to it too.
import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import postcss from 'postcss'
import selectorParser from 'postcss-selector-parser'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')
const read = file => readFileSync(path.join(root, file), 'utf8')

/** The parts whose ::after is the hover plate, which hides itself on a touchscreen. */
const plateFile = 'packages/styles/src/utils/hover-plate.css'
const hidden = read(plateFile).split('@media (hover: none)')[1]
const plates = new Set(hidden.match(/\.(?:a63-[\w-]+|hover-plate)/g))

/** Kept on a touchscreen on purpose: a tap is how a finger runs or pauses the line of text. */
const onTouch = ['.a63-TextTicker', '.a63-Marquee']

/** Whether a selector needs a :hover, outside :not(). */
function hovers(node) {
  if (node.type === 'pseudo' && node.value === ':hover') return true
  if (node.type === 'pseudo' && node.value === ':not') return false
  return node.nodes?.some(hovers) ?? false
}

function isPlate(selector) {
  if (!/::?after$/.test(String(selector).trim())) return false
  let plate = false
  selector.walkClasses(({ value }) => {
    // A SidebarNavTree item is a Sidebar menu button, and a row's link clears its plate.
    if (plates.has(`.${value}`) || value.startsWith('a63-SidebarNavTree-row')) plate = true
  })
  return plate
}

function needsPointer(rule) {
  for (let at = rule.parent; at; at = at.parent)
    if (at.type === 'atrule' && at.name === 'media' && /\(hover: (?:hover|none)\)/.test(at.params))
      return false
  return true
}

/** The selectors that keep a hover after a tap. */
function stuck(css) {
  const found = []
  postcss.parse(css).walkRules(rule => {
    if (!needsPointer(rule)) return
    const texts = rule.selectors.map(text => text.replace(/\s+/g, ' ').trim())
    for (const selector of selectorParser().astSync(rule.selector).nodes) {
      const text = String(selector).replace(/\s+/g, ' ').trim()
      // A rule that draws the same at rest changes nothing under the pointer.
      if (texts.includes(text.replace(':hover', ''))) continue
      if (hovers(selector) && !isPlate(selector) && !onTouch.some(name => text.includes(name)))
        found.push(text)
    }
  })
  return found
}

test('finds a hover that stays after a tap', () => {
  assert.deepEqual(
    stuck(`.a:hover {} .b:not(:hover) {} .c:is(:hover, :focus-visible) {}
      .a63-Item:hover::after {} .a63-Item:hover {} .e, .e:hover {} @media (hover: hover) { .d:hover {} }`),
    ['.a:hover', '.c:is(:hover, :focus-visible)', '.a63-Item:hover']
  )
})

test('no published stylesheet keeps a hover after a tap', () => {
  const files = globSync('packages/*/src/**/*.css', { cwd: root }).filter(
    file => !file.endsWith('.native.css') && file !== plateFile
  )
  assert.ok(files.length > 50)
  assert.deepEqual(
    files.flatMap(file => stuck(read(file)).map(selector => `${file}: ${selector}`)),
    []
  )
})
