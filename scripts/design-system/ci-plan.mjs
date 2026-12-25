/**
 * Writes the CI plan (lib/ci-plan.mjs) for the running workflow to GITHUB_OUTPUT. Runs before any
 * install, so it uses only Node, git and `gh`. The checkout needs the commit and its first parent.
 */
import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, readFileSync } from 'node:fs'
import process from 'node:process'
import { setTimeout as sleep } from 'node:timers/promises'

import { planCi } from './lib/ci-plan.mjs'
import { publishedPackageDirs } from './published-packages.mjs'
import { findMergedPull, pullCiCovers } from './lib/release-preflight.mjs'

const {
  GITHUB_EVENT_NAME: event,
  GITHUB_EVENT_PATH: eventPath,
  GITHUB_OUTPUT: output,
} = process.env
const { GITHUB_REPOSITORY: repository, GITHUB_SHA: sha } = process.env
const payload = JSON.parse(readFileSync(eventPath, 'utf8'))

const run = (command, args) =>
  execFileSync(command, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
const git = (...args) => run('git', args)
const api = path => JSON.parse(run('gh', ['api', `repos/${repository}/${path}`]))
const treeOf = commit => api(`git/commits/${commit}`).tree.sha

/** Whether the merged pull request's CI passed on the files this push holds. */
async function coveredByPull() {
  // Right after a merge GitHub may not have linked the pull request to the commit yet.
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const pull = findMergedPull(api(`commits/${sha}/pulls`), { sha, repository })
      if (pull) {
        const { covered, reason } = pullCiCovers({
          pull,
          commitTree: treeOf(sha),
          headTree: treeOf(pull.head.sha),
          headCheckRuns: api(`commits/${pull.head.sha}/check-runs?check_name=ci-status`).check_runs,
        })
        console.log(reason)
        return covered
      }
    } catch (error) {
      console.log(`Could not read the pull request: ${error.message}`)
    }
    await sleep(5000)
  }
  return false
}

/**
 * The files this run's change touches, against HEAD's first parent: the pull request's merge into
 * main, or a squashed merge on main. Empty when that parent is not the whole story (a pull request
 * into another branch, a push of several commits), and an empty list runs every job.
 */
function changedFiles() {
  const base = event === 'pull_request' && payload.pull_request.base.ref === 'main'
  const single = event === 'push' && payload.before === git('rev-parse', 'HEAD^1').trim()
  if (!base && !single) return []
  return git('diff', '--name-only', '--no-renames', 'HEAD^1', 'HEAD').split('\n').filter(Boolean)
}

/** Whether a push changed a published version, however it was merged and titled. */
const bumpsVersion = () =>
  publishedPackageDirs.some(dir => {
    const version = commit => {
      try {
        return JSON.parse(git('show', `${commit}:${dir}/package.json`)).version
      } catch {
        return undefined
      }
    }
    return version('HEAD^1') !== version('HEAD')
  })

const files = changedFiles()
const plan = planCi({
  event,
  headRef: payload.pull_request?.head.ref,
  draft: payload.pull_request?.draft,
  versionCommit: event === 'push' && bumpsVersion(),
  covered: event === 'push' && (await coveredByPull()),
  files,
  changesets: files
    .filter(file => /^\.changeset\/.+\.md$/.test(file) && existsSync(file))
    .map(file => readFileSync(file, 'utf8')),
})

console.log(
  `${plan.kind}: ${plan.jobs.join(', ') || 'nothing to run'} (contrast: ${plan.contrast})`
)
appendFileSync(
  output,
  Object.entries({ ...plan, jobs: JSON.stringify(plan.jobs) })
    .map(([name, value]) => `${name}=${value}\n`)
    .join('')
)
