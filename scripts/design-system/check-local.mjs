/**
 * The local stand-in for CI's checks, packages, units and styles jobs, to run before pushing. Runs
 * their steps one after another and stops at the first failure. Left to CI: the project starter,
 * the pack and release-set smoke tests, and the browser jobs (stories, cross-browser, visual,
 * docs). The `checks` job is `pnpm check:static` here too; keep the rest in step with
 * .github/workflows/ci.yml.
 *
 * Usage: pnpm check:local
 */
import { execSync } from 'node:child_process'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const f = (pkg, script) => `pnpm --filter ${pkg} ${script}`

const steps = [
  ['changeset', 'pnpm changeset status --since=origin/main'],
  ['static checks', 'pnpm check:static'],
  [
    'build',
    ['ui-foundation', 'ui-react', 'mdx', 'inform', 'agent', 'widgets', 'desktop'].map(p =>
      f(`@atom63/${p}`, 'build')
    ),
  ],
  [
    'api reports, package correctness, size, root deps',
    [
      'pnpm check:api-report',
      'pnpm check:package-correctness',
      'pnpm check:ui-react-size',
      'pnpm check:ui-react-root-deps',
    ],
  ],
  [
    'tests and typecheck',
    [
      f('@atom63/styles', 'test'),
      'pnpm check:control-alignment',
      f('@atom63/ui-foundation', 'typecheck'),
      f('@atom63/ui-react', 'typecheck'),
      f('@atom63/ui-react', 'test'),
      f('@atom63/ui-react', 'test:browser'),
      f('@atom63/mdx', 'typecheck'),
      f('@atom63/mdx', 'test'),
      ...['logo', 'inform', 'agent', 'widgets', 'desktop'].flatMap(p => [
        f(`@atom63/${p}`, 'typecheck'),
        f(`@atom63/${p}`, 'test'),
      ]),
      f('@atom63/templates', 'typecheck'),
      f('@atom63/storybook', 'typecheck'),
      f('@atom63/storybook', 'test:ssr'),
      f('atom63-replication-benchmark', 'typecheck'),
    ],
  ],
]

const start = Date.now()
for (const [name, commands] of steps) {
  const t = Date.now()
  for (const command of [commands].flat()) {
    try {
      execSync(command, { cwd: root, stdio: 'inherit' })
    } catch {
      process.stderr.write(`\ncheck:local failed at "${name}": ${command}\n`)
      process.exit(1)
    }
  }
  process.stdout.write(`check:local ✓ ${name} (${Math.round((Date.now() - t) / 1000)}s)\n`)
}
process.stdout.write(`check:local: all passed in ${Math.round((Date.now() - start) / 1000)}s\n`)
