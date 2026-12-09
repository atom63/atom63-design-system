import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { rootOnlyReadsOfScoped } from './token-scope.mjs'

/*
 * Root-only tokens that read scoped tokens and predate this check. A nested
 * radius, density or theme scope does not recompute them (for example a
 * nested [data-a63-radius='round'] changes --radius-multiplier but inherits the
 * root's --radius-lg). Fix them by declaring them where what they read is
 * declared, then delete them here; the list may only shrink.
 */
const KNOWN = ['--a63-choice-switch-thumb-size']

test('finds a root-only token that reads a token another selector redeclares', () => {
  const entries = [
    { cssVar: '--a', scope: ':root', value: 'red' },
    { cssVar: '--a', scope: '.dark', value: 'blue' },
    { cssVar: '--b', scope: ':root', value: 'color-mix(in oklch, var(--a) 12%, transparent)' },
    { cssVar: '--c', scope: ':root', value: 'var(--b)' },
    { cssVar: '--d', scope: ':root', value: 'var(--a)' },
    { cssVar: '--d', scope: '.dark', value: 'var(--a)' },
  ]
  assert.deepEqual(rootOnlyReadsOfScoped(entries), [['--b', ['--a']]])
})

test('no new root-only token reads a scoped token, and fixed ones leave the list', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
  const manifest = JSON.parse(readFileSync(path.join(root, 'generated/atom63.tokens.json'), 'utf8'))
  const found = rootOnlyReadsOfScoped(manifest.entries).map(([token]) => token)
  assert.deepEqual(
    found.filter(token => !KNOWN.includes(token)),
    [],
    'declare these in the same contexts as the tokens they read'
  )
  assert.deepEqual(
    KNOWN.filter(token => !found.includes(token)),
    [],
    'these no longer read a scoped token from :root; remove them from KNOWN'
  )
})
