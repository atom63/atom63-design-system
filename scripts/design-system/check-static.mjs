/**
 * Every check that reads the sources and needs no build and no browser: CI's `checks` job, and the
 * first step of `pnpm check:local`. Runs them side by side and to the end, so one run names every
 * stale generated file and every finding, each with its own command to fix it.
 *
 * Usage: pnpm check:static [name…]   only the checks whose name contains one of the words
 */
import { spawn } from 'node:child_process'
import { availableParallelism } from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { mapLimit } from './lib/map-limit.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const f = (pkg, script) => `pnpm --filter @atom63/${pkg} ${script}`
const lint = [
  'ui-react',
  'styles',
  'ui-foundation',
  'mdx',
  'brand',
  'inform',
  'agent',
  'widgets',
  'desktop',
  'templates',
]

/** Slowest first, so the last ones to finish are short. The `generated` ones compare a file with its source. */
const checks = {
  format: 'pnpm format:check',
  ...Object.fromEntries(lint.map(name => [`lint ${name}`, f(name, 'lint')])),
  'tests of scripts': 'pnpm test:scripts',
  'tests of design': f('design', 'test'),
  'tests of cli': f('cli', 'test'),
  'tests of eslint-plugin': f('eslint-plugin', 'test'),
  'generated design': 'pnpm check:generated',
  'generated tokens': f('styles', 'check:dtcg'),
  'generated token manifest': f('styles', 'check:tokens'),
  'generated z-layers': f('styles', 'check:z-layers'),
  'generated motion': f('styles', 'check:motion'),
  'generated shadcn bridges': f('styles', 'check:roles'),
  'generated utilities': f('ui-react', 'check:utilities'),
  'generated contracts': f('ui-foundation', 'check:contracts'),
  'generated agent index': 'pnpm check:agent-index',
  'generated registry': 'pnpm check:registry',
  'generated AGENTS.md block': 'pnpm check:agents-md',
  'generated lint data': f('eslint-plugin', 'check:data'),
  'generated package surface':
    'pnpm check:package-surface && git diff --exit-code -- docs/design-system/audits/package-surface.json',
  'dependency versions': 'pnpm check:dependency-version-policy',
  themes: 'pnpm check:theme-authoring',
  craft: 'pnpm check:craft',
  'single source': 'pnpm check:single-source',
  'contract consistency': 'pnpm check:contract-consistency',
  completeness: 'pnpm check:completeness',
  templates: 'pnpm check:templates',
  'visual baselines': 'pnpm check:visual-baselines',
  'runtime craft baseline': f('storybook', 'check:craft-baseline'),
  scaffold:
    'pnpm ds:new scaffold-probe --dry-run --archetype marker --category feedback-and-utilities' +
    ' --summary "Probe that the scaffold still finds every registry anchor."' +
    ' --when "Never written: the dry run only resolves the registry edits."' +
    ' --when-not "A real component=badge" --guidance "Never written either." --related badge,kbd',
}

const words = process.argv.slice(2)
const selected = Object.entries(checks).filter(
  ([name]) => words.length === 0 || words.some(word => name.includes(word))
)

/** @returns {Promise<{ ok: boolean, output: string }>} */
const run = command =>
  new Promise(resolve => {
    const child = spawn(command, { cwd: root, shell: true })
    let output = ''
    child.stdout.on('data', chunk => (output += chunk))
    child.stderr.on('data', chunk => (output += chunk))
    child.on('close', code => resolve({ ok: code === 0, output }))
  })

const failed = []
await mapLimit(selected, availableParallelism(), async ([name, command]) => {
  const start = Date.now()
  const { ok, output } = await run(command)
  process.stdout.write(`${ok ? '✓' : '✗'} ${name} (${Math.round((Date.now() - start) / 1000)}s)\n`)
  if (!ok) failed.push({ name, command, output })
})

for (const { name, command, output } of failed)
  process.stderr.write(`\n── ${name}: ${command}\n${output.trimEnd()}\n`)
if (failed.length > 0) {
  process.stderr.write(`\n${failed.length} failed: ${failed.map(({ name }) => name).join(', ')}\n`)
  process.exit(1)
}
if (selected.length === 0) {
  process.stderr.write(`No check matches ${words.join(' ')}\n`)
  process.exit(1)
}
process.stdout.write(`All ${selected.length} checks passed.\n`)
