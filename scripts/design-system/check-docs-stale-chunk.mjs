/**
 * Acts out a deploy while a tab of the built docs site is open: the tab asks for
 * a page chunk whose hashed name the new deploy no longer has and gets a 404.
 * The site must reload once and arrive on the page the reader asked for, with
 * the router's error page never painted. A chunk that is still missing after
 * the reload is really broken, and must reach the error page, not a reload loop.
 *
 * Needs `pnpm --filter @atom63/docs build` first, and Playwright's Chromium.
 *
 * Usage: node scripts/design-system/check-docs-stale-chunk.mjs
 */
import { existsSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { chromium } from 'playwright'

import { preview } from './lib/route-check.mjs'

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../apps/docs')
const ERROR_TEXT = 'Something went wrong'
/**
 * Links to follow after the deploy: a page written in MDX (one chunk), and a
 * component page, whose example loads on its own with several chunks.
 */
const LINKS = [
  { from: '/', to: '/docs', heading: 'Atom63 Design System' },
  { from: '/components/badge', to: '/components/button', heading: 'Button' },
]
/** A real reload takes a network round trip, long enough to see an error page behind it. */
const RELOAD_DELAY_MS = 500

if (!existsSync(path.join(appDir, 'dist/index.html'))) {
  process.stderr.write('No docs build. Run `pnpm --filter @atom63/docs build` first.\n')
  process.exit(1)
}

/** Opens `from`, follows its link to `to` with every chunk not loaded yet gone, and reports what happened. */
async function followStaleLink(browser, url, { from, to, heading, goneAfterReload = false }) {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  try {
    const page = await context.newPage()
    let documents = 0
    const missing = new Set()
    let deployed = false
    let errorPainted = false
    await context.exposeFunction('reportErrorPage', () => {
      errorPainted = true
    })
    await context.addInitScript(text => {
      const watch = () => {
        if (document.body?.innerText.includes(text)) window.reportErrorPage()
        requestAnimationFrame(watch)
      }
      requestAnimationFrame(watch)
    }, ERROR_TEXT)
    await page.route('**/*', async route => {
      const request = route.request()
      if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
        documents += 1
        if (documents > 1) await new Promise(resolve => setTimeout(resolve, RELOAD_DELAY_MS))
      }
      const { pathname } = new URL(request.url())
      if (deployed && documents === 1 && pathname.startsWith('/assets/')) missing.add(pathname)
      if (missing.has(pathname) && (documents === 1 || goneAfterReload)) {
        return route.fulfill({ status: 404, body: '' })
      }
      return route.continue()
    })

    await page.goto(`${url}${from}`, { waitUntil: 'networkidle' })
    deployed = true
    await page.locator(`a[href="${to}"]:visible`).first().click()
    // Long enough for the reload, and for a second one that must not happen.
    await page.waitForTimeout(4000)
    return {
      arrived: await page
        .getByRole('heading', { level: 1, name: heading, exact: true })
        .isVisible(),
      errorPainted,
      missing: missing.size,
      path: new URL(page.url()).pathname,
      reloads: documents - 1,
    }
  } finally {
    await context.close()
  }
}

const browser = await chromium.launch()
const server = await preview(appDir).catch(async error => {
  await browser.close()
  throw error
})
const problems = []
try {
  const [broken, ...stale] = await Promise.all([
    followStaleLink(browser, server.url, { ...LINKS[0], goneAfterReload: true }),
    ...LINKS.map(link => followStaleLink(browser, server.url, link)),
  ])
  for (const [index, result] of stale.entries()) {
    const { to } = LINKS[index]
    if (result.missing === 0) problems.push(`${to}: asked for no chunk, so nothing was tested`)
    if (result.reloads !== 1) problems.push(`${to}: reloaded ${result.reloads} times, expected 1`)
    if (!result.arrived || result.path !== to) {
      problems.push(`${to}: the reader did not arrive (ended on ${result.path})`)
    }
    if (result.errorPainted) problems.push(`${to}: the error page was painted`)
  }
  if (broken.reloads !== 1) {
    problems.push(`a broken chunk: reloaded ${broken.reloads} times, expected 1`)
  }
  if (!broken.errorPainted) problems.push('a broken chunk: the error page never showed')
} finally {
  await browser.close()
  server.stop()
}

if (problems.length > 0) {
  process.stderr.write(`The docs site mishandles a stale chunk:\n  ${problems.join('\n  ')}\n`)
  process.exit(1)
}
process.stdout.write('The docs site recovers from a stale chunk with one reload.\n')
