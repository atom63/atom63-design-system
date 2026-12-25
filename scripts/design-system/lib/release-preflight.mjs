/**
 * Decides whether CI already passed on the files a commit on `main` holds.
 *
 * Merging an up-to-date pull request puts the exact tree CI tested on `main` under
 * a new commit id, so a second run proves nothing new: CI on `main` skips its jobs
 * (ci-plan.mjs), and a publish need not wait for it. The Version Packages pull
 * request runs every job there is before it can merge. Anything short of an
 * identical tree and a passing ci-status is tested on the commit itself.
 */

export const releaseBranch = 'changeset-release/main'

/** The merged pull request that produced `sha`, if any. */
export function findMergedPull(pulls, { sha, repository }) {
  return pulls.find(
    pull =>
      pull.merged_at &&
      pull.merge_commit_sha === sha &&
      pull.base.ref === 'main' &&
      pull.head.repo?.full_name === repository
  )
}

/** The merged Version Packages pull request that produced `sha`, if any. */
export function findReleasePull(pulls, commit) {
  const pull = findMergedPull(pulls, commit)
  return pull?.head.ref === releaseBranch ? pull : undefined
}

/**
 * The check a CI run reports once every job there is passed. A pull request's `ci-status` also passes
 * when jobs were left out because they could not see the change, so a release asks for this one.
 */
export const fullRunCheck = 'ci-full'

/** The state of the newest run of a check GitHub Actions reported: 'passed', 'failed', 'skipped' or 'pending'. */
export function ciStatus(checkRuns, name = 'ci-status') {
  const latest = checkRuns
    .filter(run => run.name === name && run.app?.slug === 'github-actions')
    .sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at))
    .at(-1)
  if (latest?.status !== 'completed') return 'pending'
  if (latest.conclusion === 'skipped') return 'skipped'
  return latest.conclusion === 'success' ? 'passed' : 'failed'
}

/** Whether the pull request's CI covers the release commit, with the reason for the log. */
export function pullCiCovers({ pull, commitTree, headTree, headCheckRuns, check = 'ci-status' }) {
  if (!pull) return { covered: false, reason: 'no merged pull request' }
  if (!commitTree || commitTree !== headTree)
    return { covered: false, reason: `main differs from the head of #${pull.number}` }
  const status = ciStatus(headCheckRuns, check)
  if (status !== 'passed')
    return { covered: false, reason: `${check} on the head of #${pull.number}: ${status}` }
  return { covered: true, reason: `CI passed on the same tree (${commitTree}) in #${pull.number}` }
}
