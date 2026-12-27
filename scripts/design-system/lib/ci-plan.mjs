/**
 * Decides which CI jobs a run needs, so a change is tested by what can see it and the same files are
 * tested once.
 *
 * - `nightly` (the schedule, a manual run) and `release` (the Version Packages pull request once it
 *   is ready, and a version commit on `main` whose files differ from it) run everything, with the
 *   suites a pull request leaves out: Firefox and WebKit, and the whole contrast domain.
 * - `release-draft` is the Version Packages pull request while changes still collect in it. Each merge
 *   rewrites it, so it only checks the version set. It reports `ci-status (draft)`, which branch
 *   protection does not accept: only a full run lets it merge.
 * - `covered` is a push to `main` of the exact files a pull request's CI passed on: nothing to run.
 * - `change` is any other pull request or push. A job is left out only when every changed file is on
 *   its list of files it cannot see, so an unknown path runs every job.
 */

import { releaseBranch } from './release-preflight.mjs'

const PULL_JOBS = [
  'checks',
  'packages',
  'starter',
  'units',
  'styles',
  'stories',
  'visual',
  'docs',
  'docs-visual',
]
const RELEASE_JOBS = [...PULL_JOBS, 'cross-browser']

/** Files only people, agents and the `checks` job read. */
const RECORDS = [
  /^docs\/(runs|harness|research)\//,
  /^docs\/design-system\/(?!roadmap-next\.md$)[^/]+\.md$/,
  /^docs\/design-system\/audits\/registry-consumer-smoke\.json$/,
  /^\.claude\//,
  /^[^/]+\.md$/,
  /^\.changeset\//,
  /^apps\/figma-plugin\//,
  /^packages\/demo-recorder\//,
]
const ADRS = /^docs\/design-system\/adr\//
const TOOL_PACKAGES = /^packages\/(cli|create|eslint-plugin)\//
const DOCS_SITE = /^apps\/docs\//
const BENCHMARKS = /^benchmarks\//
/** Read by Storybook and the unit tests only. The token tests load no story and no React test. */
const REACT_TESTS =
  /^packages\/(ui-react|mdx|inform|agent|widgets|desktop|logo|templates)\/.+\.(stories|test)\.tsx?$/

const STORY_BLIND = [...RECORDS, ADRS, DOCS_SITE, BENCHMARKS, TOOL_PACKAGES]
const PACKAGE_BLIND = [...RECORDS, ADRS, BENCHMARKS, /^apps\/(?!docs\/package\.json$)/]

/** The files each job cannot see. `checks` has none: it always runs. */
const BLIND = {
  packages: PACKAGE_BLIND,
  starter: PACKAGE_BLIND,
  units: [...RECORDS, ADRS, TOOL_PACKAGES],
  styles: [...STORY_BLIND, /^apps\/storybook\//, REACT_TESTS],
  stories: STORY_BLIND,
  visual: STORY_BLIND,
  docs: RECORDS,
  'docs-visual': RECORDS,
}

/** `packages` installs the set the pending changesets would release; the docs changelog lists them. */
const READS_CHANGESETS = new Set(['packages', 'docs', 'docs-visual'])

/** A palette change can fail between two of the sampled tints, so it walks them all. */
const PALETTE = [
  /^packages\/design\/(tokens|lib)\//,
  /^packages\/styles\/(scripts\/|src\/tokens\/contrast)/,
  /^packages\/ui-react\/src\/theme\/core\//,
  /^scripts\/design-system\/(plate-palette|lib\/plate-palette)\.mjs$/,
]

/** Whether a changeset releases something, rather than recording that nothing ships. */
export const bumpsPackage = changeset =>
  /^['"]?@atom63\/[\w-]+['"]?:\s*(patch|minor|major)\s*$/m.test(changeset)

/**
 * @param {object} run
 * @param {string} run.event the GitHub event name
 * @param {string} [run.headRef] the pull request's branch
 * @param {boolean} [run.draft] whether the pull request is a draft
 * @param {boolean} [run.versionCommit] whether a push is the Version Packages commit
 * @param {boolean} [run.covered] whether a pull request's CI passed on the files a push holds
 * @param {string[]} [run.files] the changed files
 * @param {string[]} [run.changesets] the text of the changed changesets
 * @returns {{ kind: string, jobs: string[], contrast: 'full' | 'sample', status: string, full: boolean }}
 */
export function planCi({
  event,
  headRef,
  draft = false,
  versionCommit = false,
  covered = false,
  files = [],
  changesets = [],
}) {
  const plan = (kind, jobs, contrast = 'sample', status = 'ci-status') => ({
    kind,
    jobs,
    contrast,
    status,
    // Everything ran: the `ci-full` check says so, and only that lets a release publish.
    full: kind === 'nightly' || kind === 'release',
  })
  if (event === 'schedule' || event === 'workflow_dispatch')
    return plan('nightly', RELEASE_JOBS, 'full')
  if (event === 'pull_request' && headRef === releaseBranch)
    return draft
      ? plan('release-draft', ['checks', 'packages'], 'sample', 'ci-status (draft)')
      : plan('release', RELEASE_JOBS, 'full')
  if (event === 'push' && covered) return plan('covered', [])
  if (event === 'push' && versionCommit) return plan('release', RELEASE_JOBS, 'full')

  const released = changesets.some(bumpsPackage)
  const contrast =
    files.length === 0 || files.some(file => PALETTE.some(path => path.test(file)))
      ? 'full'
      : 'sample'
  const jobs = PULL_JOBS.filter(job => {
    if (released && READS_CHANGESETS.has(job)) return true
    const blind = BLIND[job]
    // No list of files is no reason to leave a job out.
    return !blind || files.length === 0 || !files.every(file => blind.some(path => path.test(file)))
  })
  return plan('change', jobs, contrast)
}
