import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { it } from 'node:test'

import { bumpsPackage, planCi } from './ci-plan.mjs'

const pull = (files, rest) => planCi({ event: 'pull_request', headRef: 'feature', files, ...rest })
const release = { event: 'pull_request', headRef: 'changeset-release/main' }
const all = pull(['some/new/path.ts']).jobs

it('runs every job for a path it does not know, or with no list of files', () => {
  assert.equal(all.length, 9)
  assert.ok(!all.includes('cross-browser'))
  assert.deepEqual(pull([]).jobs, all)
  assert.deepEqual(pull(['docs/runs/a.md', 'pnpm-lock.yaml']).jobs, all)
  assert.deepEqual(pull(['.github/workflows/ci.yml']).jobs, all)
})

it('runs only checks for a record, and the packages when a changeset releases something', () => {
  const record = ['docs/runs/a.md', '.changeset/a.md', 'AGENTS.md']
  assert.deepEqual(pull(record, { changesets: ['---\n---\n'] }).jobs, ['checks'])
  assert.deepEqual(pull(record, { changesets: ["---\n'@atom63/mdx': patch\n---\nFix."] }).jobs, [
    'checks',
    'packages',
    'docs',
    'docs-visual',
  ])
  // The docs site reads this one.
  assert.ok(pull(['docs/design-system/roadmap-next.md']).jobs.includes('docs'))
})

it('leaves out only the jobs that cannot see a change', () => {
  assert.deepEqual(pull(['apps/docs/src/pages/a.mdx']).jobs, [
    'checks',
    'units',
    'docs',
    'docs-visual',
  ])
  assert.ok(pull(['apps/docs/package.json']).jobs.includes('packages'))
  const story = pull(['packages/ui-react/src/components/card/card.stories.tsx']).jobs
  assert.ok(story.includes('visual') && !story.includes('styles'))
  const css = pull(['packages/ui-react/src/components/card/card.css'])
  assert.deepEqual(css.jobs, all)
})

it('walks the whole contrast domain when the palette changes', () => {
  assert.equal(pull(['packages/design/tokens/surface.resolver.json']).contrast, 'full')
  assert.equal(pull(['packages/ui-react/src/theme/core/auto-primary.ts']).contrast, 'full')
  assert.equal(pull(['packages/ui-react/src/components/card/card.css']).contrast, 'sample')
})

it('runs everything before a release, and only the version set while it is a draft', () => {
  const ready = planCi({ ...release, files: ['docs/runs/a.md'] })
  assert.equal(ready.contrast, 'full')
  assert.equal(ready.status, 'ci-status')
  assert.equal(ready.full, true)
  // A release needs `ci-full`, which a run that left something out never reports.
  assert.equal(planCi({ event: 'push', covered: true }).full, false)
  assert.equal(pull([]).full, false)
  for (const job of [...all, 'cross-browser']) assert.ok(ready.jobs.includes(job), job)
  assert.deepEqual(planCi({ event: 'schedule' }).jobs, ready.jobs)
  const draft = planCi({ ...release, draft: true })
  assert.deepEqual(draft.jobs, ['checks', 'packages'])
  // Branch protection and the release preflight look for `ci-status`, so a draft can't pass as one.
  assert.notEqual(draft.status, 'ci-status')
})

it('tests files on main once', () => {
  assert.deepEqual(planCi({ event: 'push', covered: true, versionCommit: true }).jobs, [])
  assert.ok(planCi({ event: 'push', versionCommit: true }).jobs.includes('cross-browser'))
  assert.deepEqual(planCi({ event: 'push' }).jobs, all)
})

it('tells an empty changeset from one that releases', () => {
  assert.equal(bumpsPackage('---\n---\n\nTooling only: @atom63/mdx: patch notes'), false)
  assert.equal(bumpsPackage('---\n"@atom63/ui-react": minor\n---\n'), true)
})

it('names jobs the workflow has, each behind the plan, and all of them in ci-status', () => {
  const workflow = readFileSync(
    new URL('../../../.github/workflows/ci.yml', import.meta.url),
    'utf8'
  )
  const status = workflow.slice(workflow.indexOf('\n  ci-status:'))
  for (const job of new Set([...all, 'cross-browser'])) {
    const start = workflow.indexOf(`\n  ${job}:\n`)
    assert.ok(start > 0, `${job} is not in ci.yml`)
    const head = workflow.slice(start, workflow.indexOf('steps:', start))
    assert.ok(head.includes(`contains(fromJSON(needs.plan.outputs.jobs), '${job}')`), job)
    assert.match(status, new RegExp(`\\n\\s+${job},\\n`))
  }
})
