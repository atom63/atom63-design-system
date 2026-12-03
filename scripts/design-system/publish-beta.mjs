/**
 * Publishes first-wave package versions that are not on npm yet to the `beta`
 * dist-tag. Replaces `changeset publish`, whose 3.0.1 publish plan misreads
 * `pnpm info` (locally it plans already-published packages as first releases on
 * `latest`; in CI it crashes on missing dist-tags).
 *
 * Each package is packed with pnpm, which rewrites `workspace:*` ranges, and the
 * tarball is published with the npm CLI, which performs trusted-publisher OIDC
 * and provenance in CI. Order follows the dependency graph.
 *
 * Until the first stable release `latest` follows the beta
 * (docs/design-system/stable-release-policy.json), so once every package is
 * published, each one's `latest` is moved to its current version, including
 * packages skipped in this run. Over OIDC this needs the "Allow npm dist-tag"
 * option on each package's trusted publisher and npm 11.21.0 or later.
 *
 * Before publishing anything it checks every dependency that this run skips
 * because its version is already on npm: if a package being published depends
 * on it, its source must not have changed since its `<name>@<version>` tag.
 * Otherwise the new package would be built against code its published
 * dependency lacks (ui-react 0.2.0-beta.30 against ui-foundation beta.18).
 *
 * Usage: node scripts/design-system/publish-beta.mjs [--dry-run]
 */
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { execCommandSync } from './lib/command.mjs'
import { publishedPackageDirs } from './published-packages.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const packageDirectories = publishedPackageDirs
const dryRun = process.argv.includes('--dry-run')
const tag = 'beta'

function isPublished(name, version) {
  try {
    execCommandSync('npm', ['view', `${name}@${version}`, 'version'], {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    return true
  } catch {
    return false
  }
}

function latestVersion(name) {
  try {
    return execCommandSync('npm', ['view', name, 'dist-tags.latest'], {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim()
  } catch {
    return ''
  }
}

function tagExists(tagName) {
  try {
    execCommandSync('git', ['rev-parse', '--verify', '--quiet', `refs/tags/${tagName}`], {
      cwd: root,
      stdio: ['ignore', 'ignore', 'ignore'],
    })
    return true
  } catch {
    return false
  }
}

// Source that does not ship: a change to it does not need a new version.
const unshippedPathspecs = [
  ':(exclude,glob)**/*.test.*',
  ':(exclude,glob)**/*.stories.*',
  ':(exclude,glob)**/CHANGELOG.md',
]

function changedSinceTag(tagName, directory) {
  try {
    execCommandSync(
      'git',
      ['diff', '--quiet', tagName, 'HEAD', '--', directory, ...unshippedPathspecs],
      { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] }
    )
    return false
  } catch {
    return true
  }
}

// Plan: read every package and ask npm which versions are already published.
const plan = packageDirectories.map(directory => {
  const packageDir = path.join(root, directory)
  const manifest = JSON.parse(readFileSync(path.join(packageDir, 'package.json'), 'utf8'))
  const { name, version, private: isPrivate, files = [] } = manifest
  if (isPrivate) throw new Error(`${name} is private and cannot be published`)
  if (!/-beta\.\d+$/.test(version))
    throw new Error(`${name}@${version} is not a beta version; refusing to publish it to "${tag}"`)
  return {
    directory,
    packageDir,
    name,
    version,
    files,
    dependencies: Object.keys({ ...manifest.dependencies, ...manifest.peerDependencies }),
    published: isPublished(name, version),
  }
})

// Guard: a skipped dependency of a package being published must be unchanged.
const byName = new Map(plan.map(entry => [entry.name, entry]))
const stale = []
for (const entry of plan) {
  if (entry.published) continue
  for (const dependencyName of entry.dependencies) {
    const dependency = byName.get(dependencyName)
    if (!dependency?.published) continue
    const tagName = `${dependency.name}@${dependency.version}`
    if (!tagExists(tagName)) {
      process.stdout.write(
        `warning: no git tag ${tagName}; cannot check that ${dependency.name} is unchanged since it was published\n`
      )
      continue
    }
    if (changedSinceTag(tagName, dependency.directory)) {
      stale.push(
        `${entry.name}@${entry.version} depends on ${tagName}, whose source changed since that tag`
      )
    }
  }
}
if (stale.length > 0) {
  throw new Error(
    `Refusing to publish:\n  ${[...new Set(stale)].join('\n  ')}\nAdd a changeset for the changed package so it gets a new version, then release again.`
  )
}

const outDir = mkdtempSync(path.join(tmpdir(), 'atom63-publish-'))
let published = 0
try {
  for (const { name, version, packageDir, files, published: onNpm } of plan) {
    if (files.includes('dist') && !existsSync(path.join(packageDir, 'dist/index.js'))) {
      throw new Error(`${name} has no dist/index.js; build it before publishing`)
    }
    if (onNpm) {
      process.stdout.write(`skip ${name}@${version} (already on npm)\n`)
      continue
    }

    const before = new Set(readdirSync(outDir))
    execCommandSync('pnpm', ['pack', '--pack-destination', outDir], {
      cwd: packageDir,
      stdio: ['ignore', 'ignore', 'inherit'],
    })
    const tarball = readdirSync(outDir).find(file => !before.has(file))
    if (!tarball) throw new Error(`pnpm pack produced no tarball for ${name}`)

    const args = ['publish', path.join(outDir, tarball), '--tag', tag, '--access', 'public']
    if (dryRun) args.push('--dry-run')
    process.stdout.write(`${dryRun ? 'dry-run ' : ''}publish ${name}@${version} --tag ${tag}\n`)
    execCommandSync('npm', args, { cwd: packageDir, stdio: 'inherit' })
    published += 1
  }
} finally {
  rmSync(outDir, { recursive: true, force: true })
}

process.stdout.write(
  `${dryRun ? 'Dry run: would publish' : 'Published'} ${published} package(s) to "${tag}".\n`
)

for (const { name, version } of plan) {
  if (latestVersion(name) === version) continue
  process.stdout.write(`${dryRun ? 'dry-run ' : ''}dist-tag add ${name}@${version} latest\n`)
  if (!dryRun) {
    execCommandSync('npm', ['dist-tag', 'add', `${name}@${version}`, 'latest'], {
      stdio: 'inherit',
    })
  }
}
