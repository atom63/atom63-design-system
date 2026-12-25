/**
 * Theme authoring guardrail: every hand-written brand list matches the brand ramp resolver, and
 * every theme folder is sound (readThemes in packages/design/scripts/themes.mjs). The generator
 * scopes the rules themselves, so the built CSS needs no check of its own.
 */
import process from 'node:process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { readThemes } from '../../packages/design/scripts/themes.mjs'
import { brandListProblems, readRepoText } from './lib/brand-lists.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const findings = [...readThemes().problems, ...brandListProblems(readRepoText(root))]

if (findings.length > 0) {
  process.stderr.write('\nTheme authoring check failed\n')
  for (const finding of findings) process.stderr.write(`- ${finding}\n`)
  process.exit(1)
}
process.stdout.write('Theme authoring check passed\n')
