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
 * `latest` follows the beta, so once every package is
 * published, each one's `latest` is moved to its current version, including
 * packages skipped in this run. Over OIDC this needs the "Allow npm dist-tag"
 * option on each package's trusted publisher and npm 11.21.0 or later.
 *
 * Before publishing anything it checks every dependency that this run skips
 * because its version is already on npm: if a package being published depends
 * on it, its source must not have changed since its `<name>@<version>` tag.
 * Otherwise the new package would be built against code its published
 * dependency lacks (ui-react 0.2.0-beta.30 against ui-foundation beta.18).
 * `--check` stops after this; CI runs it on every pull request that releases something.
 *
 * In the release workflow the publish runs in two steps, so a broken set never
 * reaches `beta` or `latest`. `--stage <tag>` publishes the new versions to a
 * staging dist-tag only; the workflow then installs them from the registry and
 * checks them (`pnpm check:release-set`). `--promote <tag>` moves `beta` and
 * `latest` to every package's current version and removes the staging tag.
 * Without either flag it publishes straight to `beta` and moves `latest`.
 *
 * Staging and promoting handle several packages at once. Nobody installs the
 * staging tag, so its order does not matter, and a faster promotion shortens the
 * time `beta` mixes old and new packages. A publish straight to `beta` keeps the
 * dependency order.
 *
 * Usage: node scripts/design-system/publish-beta.mjs [--dry-run] [--check | --stage <tag> | --promote <tag>]
 */
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { execCommandSync, spawnCommand } from './lib/command.mjs'
import { mapLimit } from './lib/map-limit.mjs'
import { publishedPackageDirs } from './published-packages.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const packageDirectories = publishedPackageDirs
const dryRun = process.argv.includes('--dry-run')
const checkOnly = process.argv.includes('--check')
const flagValue = flag => {
  const index = process.argv.indexOf(flag)
  if (index === -1) return undefined
  const value = process.argv[index + 1]
  if (!value || value.startsWith('--')) throw new Error(`${flag} needs a dist-tag name`)
  if (value === 'beta' || value === 'latest')
    throw new Error(`${flag} takes a staging tag, not "${value}"`)
  return value
}
const stageTag = flagValue('--stage')
const promoteTag = flagValue('--promote')
if (stageTag && promoteTag) throw new Error('Pass --stage or --promote, not both')
const tag = stageTag ?? 'beta'
const concurrency = 4

/** Run npm without blocking the other packages; its output prints in one piece when it ends. */
function runNpm(args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawnCommand('npm', args, { ...options, stdio: ['ignore', 'pipe', 'pipe'] })
    const output = []
    child.stdout.on('data', chunk => output.push(chunk))
    child.stderr.on('data', chunk => output.push(chunk))
    child.on('error', reject)
    child.on('close', code => {
      process.stdout.write(`$ npm ${args.join(' ')}\n${Buffer.concat(output)}`)
      if (code === 0) resolve()
      else reject(new Error(`npm ${args.join(' ')} exited with code ${code ?? 'unknown'}`))
    })
  })
}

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

function distTagVersion(name, distTag) {
  try {
    return execCommandSync('npm', ['view', name, `dist-tags.${distTag}`], {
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

async function moveDistTag(name, version, distTag) {
  if (distTagVersion(name, distTag) === version) return
  process.stdout.write(`${dryRun ? 'dry-run ' : ''}dist-tag add ${name}@${version} ${distTag}\n`)
  if (!dryRun) await runNpm(['dist-tag', 'add', `${name}@${version}`, distTag])
}

if (promoteTag) {
  const missing = plan.filter(entry => !entry.published)
  if (missing.length > 0) {
    throw new Error(
      `Cannot promote versions that are not on npm: ${missing.map(e => `${e.name}@${e.version}`).join(', ')}`
    )
  }
  await mapLimit(plan, concurrency, async ({ name, version }) => {
    await moveDistTag(name, version, 'beta')
    await moveDistTag(name, version, 'latest')
    if (distTagVersion(name, promoteTag)) {
      process.stdout.write(`${dryRun ? 'dry-run ' : ''}dist-tag rm ${name} ${promoteTag}\n`)
      if (!dryRun) await runNpm(['dist-tag', 'rm', name, promoteTag])
    }
  })
  process.stdout.write(
    `${dryRun ? 'Dry run: would promote' : 'Promoted'} ${plan.length} package(s) to "beta" and "latest".\n`
  )
  process.exit(0)
}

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

if (checkOnly) {
  process.stdout.write(
    'Every package this release leaves out is unchanged since its version on npm.\n'
  )
  process.exit(0)
}

const outDir = mkdtempSync(path.join(tmpdir(), 'atom63-publish-'))
const tarballs = []
try {
  // Pack everything first, so a package that cannot be packed stops the run before any publish.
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

    tarballs.push({ name, version, packageDir, file: path.join(outDir, tarball) })
  }

  await mapLimit(
    tarballs,
    stageTag ? concurrency : 1,
    async ({ name, version, packageDir, file }) => {
      const args = ['publish', file, '--tag', tag, '--access', 'public']
      if (dryRun) args.push('--dry-run')
      process.stdout.write(`${dryRun ? 'dry-run ' : ''}publish ${name}@${version} --tag ${tag}\n`)
      await runNpm(args, { cwd: packageDir })
    }
  )
} finally {
  rmSync(outDir, { recursive: true, force: true })
}

process.stdout.write(
  `${dryRun ? 'Dry run: would publish' : 'Published'} ${tarballs.length} package(s) to "${tag}".\n`
)

// A staged run leaves `beta` and `latest` alone until --promote.
if (!stageTag) {
  for (const { name, version } of plan) await moveDistTag(name, version, 'latest')
}
