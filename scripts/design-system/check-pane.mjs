/**
 * The local stand-in for CI's checks, packages, units and styles jobs, for a lead-harness pane before it
 * lands (HARNESS_CHECK). Runs their steps one after another and stops at the first failure. Left to
 * CI: the project starter, the pack and registry smoke tests, the Version Packages checks and the
 * browser jobs (stories, cross-browser, visual, docs). Keep the list in step with
 * .github/workflows/ci.yml.
 *
 * Usage: pnpm check:pane
 */
import { execSync } from 'node:child_process'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const f = (pkg, script) => `pnpm --filter ${pkg} ${script}`

const steps = [
  ['changeset', 'pnpm changeset status --since=origin/main'],
  [
    'generated styles and utilities',
    [
      f('@atom63/styles', 'check:dtcg'),
      f('@atom63/styles', 'check:z-layers'),
      f('@atom63/styles', 'check:motion'),
      f('@atom63/ui-react', 'check:utilities'),
    ],
  ],
  ['format', 'pnpm format:check'],
  [
    'lint',
    [
      'styles',
      'ui-foundation',
      'ui-react',
      'mdx',
      'brand',
      'inform',
      'agent',
      'widgets',
      'templates',
    ].map(p => f(`@atom63/${p}`, 'lint')),
  ],
  [
    'dependency policy and package surface',
    [
      'pnpm check:dependency-version-policy',
      'pnpm check:package-surface',
      'git diff --exit-code -- docs/design-system/audits/package-surface.json',
    ],
  ],
  [
    'contracts, tokens and roles',
    [
      f('@atom63/ui-foundation', 'check:contracts'),
      f('@atom63/styles', 'check:tokens'),
      f('@atom63/styles', 'check:roles'),
    ],
  ],
  [
    'scripts, craft, templates, registry, agent index',
    [
      'pnpm test:scripts',
      'pnpm check:theme-authoring',
      'pnpm check:token-economy',
      'pnpm check:craft',
      'pnpm check:single-source',
      'pnpm check:contract-consistency',
      'pnpm check:templates',
      'pnpm check:registry',
      'pnpm check:agent-index',
      'pnpm check:agents-md',
      f('@atom63/cli', 'test'),
      f('@atom63/eslint-plugin', 'test'),
      f('@atom63/eslint-plugin', 'check:data'),
      'pnpm ds:new scaffold-probe --dry-run --archetype marker --category feedback-and-utilities' +
        ' --summary "Probe that the scaffold still finds every registry anchor."' +
        ' --usage "Never written: the dry run only resolves the registry edits." --related badge,kbd',
    ],
  ],
  [
    'build',
    ['ui-foundation', 'ui-react', 'mdx', 'inform', 'agent', 'widgets'].map(p =>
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
      f('@atom63/mdx', 'typecheck'),
      f('@atom63/mdx', 'test'),
      ...['brand', 'inform', 'agent', 'widgets', 'demo-recorder'].flatMap(p => [
        f(`@atom63/${p}`, 'typecheck'),
        f(`@atom63/${p}`, 'test'),
      ]),
      f('@atom63/templates', 'typecheck'),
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
      process.stderr.write(`\ncheck:pane failed at "${name}": ${command}\n`)
      process.exit(1)
    }
  }
  process.stdout.write(`check:pane ✓ ${name} (${Math.round((Date.now() - t) / 1000)}s)\n`)
}
process.stdout.write(`check:pane: all passed in ${Math.round((Date.now() - start) / 1000)}s\n`)
