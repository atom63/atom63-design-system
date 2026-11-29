/**
 * Opens every page of the built docs site (the landing page and every page
 * llms.txt lists) and fails on a page that throws or logs a console error, a
 * page without exactly one h1, a page wider than the viewport, or an axe
 * violation. The component examples a page embeds are left out of the h1
 * count and axe: Storybook renders and audits each of them.
 *
 * Desktop in light mode and phone in dark mode cover both widths and both
 * modes in half the time of every combination.
 *
 * Needs `pnpm --filter @atom63/docs build` first, and Playwright's Chromium.
 *
 * Usage: node scripts/design-system/check-docs-routes.mjs [route ...]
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

/** Every page llms.txt links to, as a route: `/start/start-installation.md` -> `/start/start-installation`. */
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
  { route: '/components/component-toaster', rule: 'landmark-unique' },
  // The open card portals to the body, outside the page's landmarks.
  { route: '/components/component-hover-card', rule: 'region' },
  // AppView renders a <main> inside the site's <main>.
  { route: '/components/component-app-view', rule: 'landmark-no-duplicate-main' },
]

function isStoryArtifact(problem) {
  return STORY_ARTIFACTS.some(
    ({ route, rule }) => problem.startsWith(`${route} (`) && problem.includes(`: axe ${rule} (`)
  )
}

const requested = process.argv.slice(2)
const routes = requested.length > 0 ? requested : docsRoutes(readFileSync(llmsPath, 'utf8'))

const { problems: found, summary } = await checkRoutes({
  appDir,
  combinations: [
    { mode: 'light', viewport: 'desktop' },
    { mode: 'dark', viewport: 'phone' },
  ],
  exclude: '.doc-example-shell',
  routes,
})
const problems = found.filter(problem => !isStoryArtifact(problem))

if (problems.length > 0) {
  process.stderr.write(
    `The docs site fails its route check (${summary}):\n  ${problems.join('\n  ')}\n`
  )
  process.exit(1)
}
process.stdout.write(`The docs site passes its route check (${summary}).\n`)
