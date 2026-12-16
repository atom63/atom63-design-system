import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  compatBridgeProblems,
  contextValues,
  renderCompatBridge,
  resolveValue,
} from './compat-bridge.mjs'

const manifest = {
  entries: [
    { cssVar: '--a63-wash', value: 'var(--wash-light)', scope: ':root, .light' },
    { cssVar: '--wash-light', value: '4%', scope: ':root' },
    { cssVar: '--a63-wash', value: '8%', scope: ":is(.dark, [data-a63-mode='dark'])" },
    { cssVar: '--a63-fast', value: 'var(--duration-fast)', scope: ':root' },
    { cssVar: '--duration-fast', value: '150ms', scope: ':root' },
    {
      cssVar: '--duration-fast',
      value: '0ms',
      scope: ':root',
      conditions: ['@media (prefers-reduced-motion: reduce)'],
    },
    { cssVar: '--a63-loose', value: 'var(--nowhere)', scope: ':root' },
  ],
}

test('resolves var() chains through the context, then :root, then the fallback', () => {
  const root = contextValues(manifest)
  assert.equal(resolveValue('var(--a63-wash)', root), '4%')
  assert.equal(resolveValue('calc(var(--missing, var(--wash-light)) * 2)', root), 'calc(4% * 2)')
  assert.equal(resolveValue('var(--missing)', root), 'var(--missing)')
  const reduced = contextValues(manifest, {
    conditions: ['@media (prefers-reduced-motion: reduce)'],
  })
  assert.equal(resolveValue('var(--a63-fast)', reduced, root), '0ms')
})

test('takes a foundation value in the block context, and keeps the bridge’s own as written', () => {
  const css = renderCompatBridge(
    {
      $description: 'A test bridge.',
      blocks: [
        {
          selector: ':root',
          groups: [{ tokens: { '--a63-wash': { from: 'foundation' }, '--a63-own': 'var(--x)' } }],
        },
        {
          atRule: '@media (prefers-reduced-motion: reduce)',
          selector: ':root',
          groups: [{ tokens: { '--a63-fast': { from: 'foundation' } } }],
        },
        {
          selector: '.dark',
          mode: 'dark',
          groups: [{ tokens: { '--a63-wash': { from: 'foundation' } } }],
        },
      ],
    },
    manifest
  )
  assert.match(css, /Do not edit/)
  assert.match(css, /:root \{\n--a63-wash: 4%;\n--a63-own: var\(--x\);/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\n:root \{\n--a63-fast: 0ms;/)
  assert.match(css, /\.dark \{\n--a63-wash: 8%;/)
})

test('fails on a foundation token the foundation does not declare or cannot resolve', () => {
  const problems = compatBridgeProblems(
    {
      blocks: [
        {
          selector: ':root',
          groups: [
            {
              tokens: {
                '--a63-unknown': { from: 'foundation' },
                '--a63-loose': { from: 'foundation' },
              },
            },
          ],
        },
      ],
    },
    manifest
  )
  assert.equal(problems.length, 2)
  assert.match(problems[0], /--a63-unknown comes from the foundation, which does not declare it/)
  assert.match(problems[1], /--a63-loose resolves to var\(--nowhere\)/)
})
