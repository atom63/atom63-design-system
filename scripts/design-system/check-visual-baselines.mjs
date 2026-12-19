#!/usr/bin/env node
/**
 * Fails when two committed visual baselines (Storybook's and the docs site's) are the same image:
 * two stories that draw the same pixels (lib/visual-baselines.mjs). Fix the story so it shows what
 * its name says, or tag it `no-visual` (apps/storybook/README.md, "One baseline per picture").
 */
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { identicalBaselines } from './lib/visual-baselines.mjs'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const folders = ['apps/storybook/visual/__screenshots__', 'apps/docs/visual/__screenshots__']

const files = folders.flatMap(folder =>
  readdirSync(path.join(repoRoot, folder))
    .filter(name => name.endsWith('.png'))
    .map(name => {
      const file = path.join(folder, name)
      return { path: file, bytes: readFileSync(path.join(repoRoot, file)) }
    })
)

const groups = identicalBaselines(files)
if (groups.length > 0) {
  console.error(
    `${groups.length} group(s) of visual baselines are the same image. Make each story show what ` +
      'its name says, or tag the one that cannot `no-visual` and delete its baseline:'
  )
  for (const group of groups) console.error(`- ${group.join('\n  ')}`)
  process.exit(1)
}
console.log(`Visual baselines: ${files.length} images, no two the same.`)
