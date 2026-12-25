/**
 * Opens every page of the built docs site (the landing page and every page
 * llms.txt lists) and fails on a page that throws or logs a console error, a
 * page without exactly one h1, a page wider than the viewport, or an axe
 * violation. The component examples a page embeds are left out of the h1
 * count and axe: Storybook renders and audits each of them. The anatomy and
 * state figures are left out of the h1 count only.
 *
 * Desktop in light mode and phone in dark mode cover both widths and both
 * modes in half the time of every combination. A scroller that scrolls on past
 * the end of its content (empty space at the bottom of the page) fails too. The pages people land on are
 * also opened at 2300px, and every page fails when its <main> has collapsed
 * into a narrow column (a glued class name once did that to the landing page).
 *
 * Needs `pnpm --filter @atom63/docs build` first, and Playwright's Chromium.
 *
 * `--shard=<i>/<n>` checks every n-th route from the i-th (CI runs the routes in
 * parallel jobs); the pages people land on are opened at 2300px in the shard
 * that holds them.
 *
 * Usage: node scripts/design-system/check-docs-routes.mjs [--shard=<i>/<n>] [route ...]
 */
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { checkRoutes } from './lib/route-check.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const appDir = path.join(root, 'apps/docs')
const llmsPath = path.join(appDir, 'dist/llms.txt')

if (!existsSync(llmsPath)) {
  process.stderr.write('No docs build. Run `pnpm --filter @atom63/docs build` first.\n')
  process.exit(1)
}

/** Every page llms.txt links to, as a route: `/docs/installation.md` -> `/docs/installation`. */
function docsRoutes(llms) {
  const routes = [...llms.matchAll(/\]\((\/[^)\s]*)\.md\)/g)].map(([, route]) => route)
  return [...new Set(['/', ...routes])]
}

/**
 * Violations that come from a Storybook story a component page embeds, where
 * the story renders something that belongs to a whole app and so escapes the
 * example's frame. Each story passes axe on its own in Storybook. Remove an
 * entry once its story stops doing it.
 */
const STORY_ARTIFACTS = [
  // The story mounts its own Toaster next to the site's.
  { route: '/components/toaster', rule: 'landmark-unique' },
  // The open card portals to the body, outside the page's landmarks.
  { route: '/components/hover-card', rule: 'region' },
  // AppView renders a <main> inside the site's <main>.
  { route: '/components/app-view', rule: 'landmark-no-duplicate-main' },
]

function isStoryArtifact(problem) {
  return STORY_ARTIFACTS.some(
    ({ route, rule }) => problem.startsWith(`${route} (`) && problem.includes(`: axe ${rule} (`)
  )
}

const args = process.argv.slice(2)
const shardArg = args.find(arg => arg.startsWith('--shard='))
const requested = args.filter(arg => arg !== shardArg)
const allRoutes = requested.length > 0 ? requested : docsRoutes(readFileSync(llmsPath, 'utf8'))

/** `--shard=2/3` keeps routes 1, 4, 7 … (0-based), so every shard gets a similar mix. */
function shardOf(list, spec) {
  if (!spec) return list
  const match = /^--shard=(\d+)\/(\d+)$/.exec(spec)
  const [index, count] = match ? [Number(match[1]), Number(match[2])] : []
  if (!match || count < 1 || index < 1 || index > count) {
    process.stderr.write(`Expected --shard=<i>/<n> with 1 <= i <= n, got ${spec}\n`)
    process.exit(1)
  }
  return list.filter((_, position) => position % count === index - 1)
}
const routes = shardOf(allRoutes, shardArg)

/** The pages people land on, opened at a large-screen width too. */
const LANDING_ROUTES = ['/', '/docs/installation', '/themes', '/blocks']

const EXAMPLES = '.doc-example-shell'
// An anatomy or state figure draws the component itself, and a PageTitle is an h1. axe still reads it.
const FIGURES = '.docs-figure-stage'

// At least 70% of the viewport, up to 900px: the docs column is about 1000px wide.
const minMainWidth = viewportWidth => Math.min(viewportWidth * 0.7, 900)

const { problems: found, summary } = await checkRoutes({
  appDir,
  combinations: [
    { mode: 'light', viewport: 'desktop' },
    { mode: 'dark', viewport: 'phone' },
  ],
  exclude: EXAMPLES,
  excludeHeadings: `${EXAMPLES}, ${FIGURES}`,
  minMainWidth,
  routes,
})
const wideRoutes = LANDING_ROUTES.filter(route => routes.includes(route))
const wide =
  wideRoutes.length > 0
    ? await checkRoutes({
        appDir,
        combinations: [{ mode: 'dark', viewport: 'wide' }],
        exclude: EXAMPLES,
        excludeHeadings: `${EXAMPLES}, ${FIGURES}`,
        minMainWidth,
        routes: wideRoutes,
      })
    : { problems: [], summary: '' }
const checked = wide.summary ? `${summary}; at 2300px, ${wide.summary}` : summary
const problems = [...found, ...wide.problems].filter(problem => !isStoryArtifact(problem))

if (problems.length > 0) {
  process.stderr.write(
    `The docs site fails its route check (${checked}):\n  ${problems.join('\n  ')}\n`
  )
  process.exit(1)
}
process.stdout.write(`The docs site passes its route check (${checked}).\n`)
