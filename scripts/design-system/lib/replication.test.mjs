import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  countLoc,
  findGaps,
  findSyntaxEscapes,
  meetsThresholds,
  judgePrompt,
  parseJudge,
  measureScreen,
  parseReference,
  toMatcher,
} from './replication.mjs'

const rules = escapes => escapes.map(escape => escape.rule)

test('a raw control counts, the render element of a system component does not', () => {
  const source = `import { Item } from '@atom63/ui-react'
export const A = () => (
  <>
    <a href="#x">raw</a>
    <Item render={<a href="#y" />} />
    <Item render={<button type="button">x</button>} />
  </>
)`
  assert.deepEqual(rules(findSyntaxEscapes(source)), ['raw-control'])
})

test('paint utilities on a system component are overrides; layout utilities are not', () => {
  const source = `import { ItemTitle } from '@atom63/ui-react'
export const A = () => <ItemTitle className="ms-auto truncate text-start font-semibold text-destructive-text" />`
  assert.deepEqual(
    findSyntaxEscapes(source).map(escape => escape.match),
    ['ItemTitle font-semibold', 'ItemTitle text-destructive-text']
  )
})

test('arbitrary values that read no token, arbitrary selectors, styles and imports count', () => {
  const source = `import { cn } from '@atom63/ui-react/src/lib/cn'
import { Thing } from 'some-ui-kit'
export const A = () => (
  <div className="w-[37px] pt-[env(safe-area-inset-top)] h-[var(--a63-control-height)] [&>svg]:size-6" style={{ gap: 4 }} />
)`
  assert.deepEqual(rules(findSyntaxEscapes(source)).sort(), [
    'arbitrary-selector',
    'arbitrary-value',
    'inline-style',
    'off-system-import',
    'off-system-import',
  ])
})

test('allowed imports are the published entry points, React and the icon set', () => {
  const source = `import { Button } from '@atom63/ui-react'
import { AppView } from '@atom63/ui-react/layout'
import { Chart } from '@atom63/ui-react/chart'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { local } from './local'`
  assert.deepEqual(findSyntaxEscapes(source), [])
})

test('gap notes are read from block, line and JSX comments', () => {
  const text = `/* gap: no TabBar component */
// gap: no Stat component
const a = 1 // not a gap
{/* gap: Item has no meta slot */}`
  assert.deepEqual(
    findGaps(text).map(gap => gap.text),
    ['no TabBar component', 'no Stat component', 'Item has no meta slot']
  )
})

test('lines of code skip blanks and comments', () => {
  assert.equal(countLoc('const a = 1\n\n// note\n/* block\n note */\nconst b = 2\n'), 2)
})

test('measureScreen totals escapes by rule and counts CSS rules', () => {
  const measured = measureScreen(
    new Map([
      [
        'src/screens/a.tsx',
        `export const A = () => <button type="button" style={{ color: '#ff0000' }} />`,
      ],
      ['src/screens/a.css', '.a { color: red; }\n.b { gap: 1px; }'],
    ])
  )
  assert.equal(measured.byRule['raw-control'], 1)
  assert.equal(measured.byRule['inline-style'], 1)
  assert.equal(measured.byRule['literal-color'], 1)
  assert.equal(measured.byRule['custom-css'], 2)
})

test('thresholds name each reason a screen misses them', () => {
  const thresholds = { maxAxe: 0, maxEscapes: 2, minFidelity: 0.9 }
  assert.deepEqual(
    meetsThresholds({ axe: 0, escapeCount: 2, fidelity: 0.9, overflow: 0 }, thresholds),
    {
      pass: true,
      reasons: [],
    }
  )
  const missed = meetsThresholds({ axe: 1, escapeCount: 3, fidelity: 0.5, overflow: 2 }, thresholds)
  assert.equal(missed.pass, false)
  assert.equal(missed.reasons.length, 4)
  const reportOnly = { maxAxe: 0, maxEscapes: 2, minFidelity: null }
  assert.equal(
    meetsThresholds({ axe: 0, escapeCount: 0, fidelity: 0.5, overflow: 0 }, reportOnly).pass,
    true
  )
})

test('matchers: /…/flags is a regular expression, anything else exact text', () => {
  assert.deepEqual(toMatcher('/send/i'), /send/i)
  assert.equal(toMatcher('Settings'), 'Settings')
})

test('references must not name a real product', () => {
  const reference = {
    checks: Array.from({ length: 5 }, (_, index) => ({ id: `c${index}`, role: 'button' })),
    form: 'phone',
    id: 'x',
    pattern: 'Like the Spotify home screen',
    viewport: { height: 844, width: 390 },
  }
  assert.throws(() => parseReference(JSON.stringify(reference), 'x'), /real product/)
  reference.pattern = 'A music home screen'
  assert.equal(parseReference(JSON.stringify(reference), 'x').id, 'x')
})

test('the judge reply is validated per criterion and totalled', () => {
  const reply = `Here you go {"scores":{"reference":30,"hierarchy":18,"spacing":12,"surfaces":13,"themes":9,"polish":4},"issues":["Tab bar icons are small"]}`
  assert.deepEqual(parseJudge(reply).total, 86)
  assert.throws(() => parseJudge('{"scores":{"reference":40}}'), /reference 40/)
  assert.throws(() => parseJudge('no json'), /without a JSON/)
})

test('the judge prompt names the images and never the source', () => {
  const prompt = judgePrompt(
    { form: 'phone', pattern: 'A settings list.', regions: ['Title'], title: 'Settings' },
    ['sheet.png', 'light.png']
  )
  assert.match(prompt, /sheet\.png, light\.png/)
  assert.doesNotMatch(prompt, /atom63|tsx|component/i)
})

test('a visual minimum gates only when the judge ran', () => {
  const thresholds = { maxAxe: 0, maxEscapes: 2, minVisual: 75 }
  const base = { axe: 0, escapeCount: 0, fidelity: 1, overflow: 0 }
  assert.equal(meetsThresholds(base, thresholds).pass, true)
  assert.equal(meetsThresholds({ ...base, visual: 70 }, thresholds).pass, false)
})
