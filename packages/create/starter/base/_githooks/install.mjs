/**
 * Turns on .githooks/pre-commit (`pnpm install` runs this as `prepare`). It sets
 * git's core.hooksPath only when this project is the root of its own git
 * repository and no hooks path is set yet, so it never takes over another
 * hook manager's setting or points a parent repository at this folder.
 * Otherwise it says how to wire the hook by hand.
 */
import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import path from 'node:path'

const git = args => {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return null
  }
}

const root = git(['rev-parse', '--show-toplevel'])
const hooksPath = git(['config', '--get', 'core.hooksPath'])
// Git runs hooks at the repository root, so the hand-wired command first moves into this project.
const project = root === null ? '.' : path.relative(realpathSync(root), realpathSync(process.cwd()))
const command = `${project ? `cd ${project} && ` : ''}pnpm exec atom63 check --staged && pnpm typecheck`
const byHand = `to run atom63 check before each commit, add this to your own pre-commit hook: ${command}`

if (root === null) {
  console.log(
    `Not a git repository yet: after git init, run pnpm install again to turn on .githooks/pre-commit.`
  )
} else if (hooksPath === '.githooks') {
  // Already on.
} else if (hooksPath) {
  console.log(`git core.hooksPath is already ${hooksPath}; ${byHand}`)
} else if (realpathSync(root) !== realpathSync(process.cwd())) {
  console.log(`This project is inside the git repository at ${root}; ${byHand}`)
} else {
  git(['config', 'core.hooksPath', '.githooks'])
  console.log(
    'Turned on .githooks/pre-commit: atom63 check runs on staged files before each commit.'
  )
}
