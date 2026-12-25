/**
 * Decides whether CI already passed on the files a release commit holds.
 *
 * Merging an up-to-date Version Packages pull request puts the exact tree CI
 * tested on `main` under a new commit id. CI on the pull request runs every job
 * the push to `main` runs, plus the release-set and changeset checks, so a second
 * run on the same tree proves nothing new and the publish need not wait for it.
 * Anything short of an identical tree and a passing ci-status waits for CI on the
 * commit itself.
 */

export const releaseBranch = 'changeset-release/main'

/** The merged Version Packages pull request that produced `sha`, if any. */
export function findReleasePull(pulls, { sha, repository }) {
  return pulls.find(
    pull =>
      pull.merged_at &&
      pull.merge_commit_sha === sha &&
      pull.base.ref === 'main' &&
      pull.head.ref === releaseBranch &&
      pull.head.repo?.full_name === repository
  )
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
