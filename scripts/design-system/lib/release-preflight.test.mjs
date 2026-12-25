import assert from 'node:assert/strict'
import { it } from 'node:test'

import { ciStatus, findReleasePull, pullCiCovers } from './release-preflight.mjs'

const repository = 'atom63/atom63-design-system'
const sha = 'merge'
const pull = {
  number: 992,
  merged_at: '2026-12-24T23:08:55Z',
  merge_commit_sha: sha,
  base: { ref: 'main' },
  head: { ref: 'changeset-release/main', sha: 'head', repo: { full_name: repository } },
}
const run = (conclusion, started_at = '2026-12-24T22:56:00Z', extra = {}) => ({
  name: 'ci-status',
  app: { slug: 'github-actions' },
  status: conclusion ? 'completed' : 'in_progress',
  conclusion,
  started_at,
  ...extra,
})

it('finds only the merged Version Packages pull request of this repository', () => {
  const find = change => findReleasePull([{ ...pull, ...change }], { sha, repository })
  assert.equal(find({}).number, 992)
  assert.equal(find({ merged_at: null }), undefined)
  assert.equal(find({ merge_commit_sha: 'other' }), undefined)
  assert.equal(find({ base: { ref: 'next' } }), undefined)
  assert.equal(find({ head: { ...pull.head, ref: 'feature' } }), undefined)
  assert.equal(find({ head: { ...pull.head, repo: { full_name: 'x/fork' } } }), undefined)
  assert.equal(find({ head: { ...pull.head, repo: null } }), undefined)
})

it('reads the newest ci-status run that GitHub Actions reported', () => {
  assert.equal(ciStatus([]), 'pending')
  assert.equal(ciStatus([run('success')]), 'passed')
  assert.equal(ciStatus([run('cancelled')]), 'failed')
  const later = '2026-12-24T23:30:00Z'
  assert.equal(ciStatus([run('failure', later), run('success')]), 'failed')
  assert.equal(ciStatus([run('success'), run(null, later)]), 'pending')
  assert.equal(ciStatus([run('success', later, { app: { slug: 'other' } })]), 'pending')
})

it('reuses the pull request CI only for an identical tree that passed', () => {
  const passed = { pull, commitTree: 't', headTree: 't', headCheckRuns: [run('success')] }
  assert.equal(pullCiCovers(passed).covered, true)
  assert.equal(pullCiCovers({ ...passed, headTree: 'u' }).covered, false)
  assert.equal(pullCiCovers({ ...passed, headCheckRuns: [run('failure')] }).covered, false)
  assert.equal(pullCiCovers({ ...passed, headCheckRuns: [] }).covered, false)
  assert.equal(pullCiCovers({ pull: undefined }).covered, false)
  assert.equal(pullCiCovers({ pull, headCheckRuns: [run('success')] }).covered, false)
})

it('asks a release for a run of every job, not for a passing ci-status', () => {
  const full = (conclusion, at) => run(conclusion, at, { name: 'ci-full' })
  const release = { pull, commitTree: 't', headTree: 't', check: 'ci-full' }
  const covers = headCheckRuns => pullCiCovers({ ...release, headCheckRuns }).covered
  assert.equal(covers([run('success')]), false)
  assert.equal(covers([run('success'), full('skipped')]), false)
  assert.equal(covers([run('success'), full('success')]), true)
  assert.equal(covers([full('skipped'), full('success', '2026-12-24T23:30:00Z')]), true)
  assert.equal(ciStatus([full('skipped')], 'ci-full'), 'skipped')
})
