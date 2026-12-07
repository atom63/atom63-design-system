/**
 * Fails when a changeset still plans a release of a published package. The
 * Version Packages pull request runs it: `changeset version` must have
 * consumed every changeset for the packages the release publishes, or a
 * change merged after the versions were computed would ship under a version
 * that does not describe it. Changesets for packages the release does not
 * publish may stay pending.
 *
 * Usage: node scripts/design-system/check-changesets-consumed.mjs
 */
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { execCommandSync } from './lib/command.mjs'
import { publishedPackageDirs } from './published-packages.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const published = new Set(
  publishedPackageDirs.map(
    dir => JSON.parse(readFileSync(path.join(root, dir, 'package.json'), 'utf8')).name
  )
)

// `changeset status` diffs against the local `main` branch (the config's baseBranch). A pull
// request checkout in CI has only `origin/main`, and without `main` the command exits 1 with no
// release plan, so give it a local `main` at `origin/main` first.
function hasRef(ref) {
  try {
    execCommandSync('git', ['rev-parse', '--verify', '--quiet', ref], {
      cwd: root,
      stdio: 'ignore',
    })
    return true
  } catch {
    return false
  }
}
if (!hasRef('refs/heads/main') && hasRef('refs/remotes/origin/main')) {
  execCommandSync('git', ['branch', 'main', 'origin/main'], { cwd: root, stdio: 'ignore' })
}

// With no changeset files at all, `changeset status` exits 1 ("no changesets were found"), and
// there is nothing left to consume.
const changesetFiles = readdirSync(path.join(root, '.changeset')).filter(
  name => name.endsWith('.md') && name !== 'README.md'
)
if (changesetFiles.length === 0) {
  process.stdout.write('No changesets are pending.\n')
  process.exit(0)
}

const dir = mkdtempSync(path.join(tmpdir(), 'atom63-changeset-status-'))
try {
  const output = path.join(dir, 'status.json')
  execCommandSync('pnpm', ['exec', 'changeset', 'status', `--output=${output}`], {
    cwd: root,
    // Changesets logs its errors to stdout, so keep it: the plan itself goes to the file.
    stdio: ['ignore', 'inherit', 'inherit'],
  })
  const status = JSON.parse(readFileSync(output, 'utf8'))
  const pending = status.changesets.filter(changeset =>
    changeset.releases.some(release => published.has(release.name) && release.type !== 'none')
  )
  if (pending.length > 0) {
    process.stderr.write(
      `These changesets are not in this version yet:\n${pending
        .map(c => `  .changeset/${c.id}.md (${c.releases.map(r => r.name).join(', ')})`)
        .join('\n')}\nRe-run the version step (pnpm release:version) on the current main.\n`
    )
    process.exit(1)
  }
  process.stdout.write('Every changeset for a published package is in this version.\n')
} finally {
  rmSync(dir, { recursive: true, force: true })
}
