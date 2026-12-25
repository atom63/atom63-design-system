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

/** The state of the newest ci-status run GitHub Actions reported: 'passed', 'failed' or 'pending'. */
export function ciStatus(checkRuns) {
  const latest = checkRuns
    .filter(run => run.name === 'ci-status' && run.app?.slug === 'github-actions')
    .sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at))
    .at(-1)
  if (latest?.status !== 'completed') return 'pending'
  return latest.conclusion === 'success' ? 'passed' : 'failed'
}

/** Whether the pull request's CI covers the release commit, with the reason for the log. */
export function pullCiCovers({ pull, commitTree, headTree, headCheckRuns }) {
  if (!pull) return { covered: false, reason: 'no merged Version Packages pull request' }
  if (!commitTree || commitTree !== headTree)
    return { covered: false, reason: `main differs from the head of #${pull.number}` }
  const status = ciStatus(headCheckRuns)
  if (status !== 'passed')
    return { covered: false, reason: `ci-status on the head of #${pull.number}: ${status}` }
  return { covered: true, reason: `CI passed on the same tree (${commitTree}) in #${pull.number}` }
}
