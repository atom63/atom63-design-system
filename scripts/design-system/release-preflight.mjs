/**
 * Passes once CI is known to have passed on the files this commit would publish.
 * It accepts the Version Packages pull request's CI when that tested the identical
 * tree (lib/release-preflight.mjs), and otherwise waits for ci-full, the check a run
 * of every job reports, on the commit itself. Before a manual publish from a later
 * commit, run the CI workflow by hand on main.
 *
 * Runs in the release workflow before any install, so it uses only Node and `gh`.
 * Needs GH_TOKEN, GITHUB_REPOSITORY and GITHUB_SHA.
 */
import { execFileSync } from 'node:child_process'
import process from 'node:process'
import { setTimeout as sleep } from 'node:timers/promises'

import { ciStatus, findReleasePull, fullRunCheck, pullCiCovers } from './lib/release-preflight.mjs'

const { GITHUB_REPOSITORY: repository, GITHUB_SHA: sha } = process.env
if (!repository || !sha) throw new Error('GITHUB_REPOSITORY and GITHUB_SHA are required')

const attempts = 140
const intervalMs = 30_000

const api = path =>
  JSON.parse(
    execFileSync('gh', ['api', `repos/${repository}/${path}`], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    })
  )
const treeOf = commit => api(`git/commits/${commit}`).tree.sha
const checkRunsOf = commit =>
  api(`commits/${commit}/check-runs?check_name=${fullRunCheck}`).check_runs

function checkPull() {
  const pull = findReleasePull(api(`commits/${sha}/pulls`), { sha, repository })
  if (!pull) return pullCiCovers({ pull })
  return pullCiCovers({
    pull,
    commitTree: treeOf(sha),
    headTree: treeOf(pull.head.sha),
    headCheckRuns: checkRunsOf(pull.head.sha),
    check: fullRunCheck,
  })
}

/** The shortcut is optional: without an answer from GitHub, CI on the commit decides. */
function tryPull() {
  try {
    return checkPull()
  } catch (error) {
    return { covered: false, reason: `could not read the pull request (${error.message})` }
  }
}

// The pull request is read again on every attempt: right after a merge GitHub
// may not have linked it to the commit yet.
async function waitForCi() {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const status = ciStatus(checkRunsOf(sha), fullRunCheck)
    console.log(`${fullRunCheck} on ${sha}: ${status} (attempt ${attempt})`)
    if (status === 'passed') return
    // A failure on the commit itself wins over an earlier pass on the same files.
    if (status === 'failed') throw new Error(`CI did not pass on ${sha}`)
    const { covered, reason } = tryPull()
    console.log(reason)
    if (covered) return
    // CI on this commit left jobs out, and a minute is enough for GitHub to link the pull request.
    if (status === 'skipped' && attempt > 3)
      throw new Error(
        `CI on ${sha} did not run every job. Run the CI workflow on main by hand, then retry.`
      )
    await sleep(intervalMs)
  }
  throw new Error(`CI did not finish on ${sha} in time`)
}

await waitForCi()
