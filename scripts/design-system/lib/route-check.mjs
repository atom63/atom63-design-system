/**
 * Opens every route of a built app with `vite preview`, at a desktop and a
 * phone width in light and dark mode, and reports axe violations, console
 * errors, a page without exactly one `h1`, and a page wider than the viewport.
 * check:starter runs it on the app kind.
 *
 * Needs Playwright's Chromium, and `vite` resolvable from `appDir`.
 *
 * check:docs-routes runs it on the docs site, at fewer combinations and
 * leaving out the component examples a page shows (Storybook checks those).
 */
import { createServer } from 'node:net'

import axe from 'axe-core'
import { chromium } from 'playwright'

import { spawnServer, stopCommand } from './command.mjs'

const VIEWPORTS = {
  desktop: { width: 1280, height: 800 },
  phone: { width: 390, height: 844 },
  wide: { width: 2300, height: 1300 },
}
const MODES = ['light', 'dark']

const freePort = () =>
  new Promise((resolve, reject) => {
    const server = createServer()
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
    server.on('error', reject)
  })

async function preview(appDir) {
  const port = await freePort()
  const child = spawnServer(
    'pnpm',
    ['exec', 'vite', 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'],
    { cwd: appDir, stdio: 'ignore' }
  )
  const url = `http://127.0.0.1:${port}`
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      if ((await fetch(url)).ok) return { url, stop: () => stopCommand(child) }
    } catch {
      // not up yet
    }
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  stopCommand(child)
  throw new Error('vite preview did not start')
}

const ALL_COMBINATIONS = ['desktop', 'phone'].flatMap(viewport =>
  MODES.map(mode => ({ mode, viewport }))
)

/**
 * @param {{
 *   appDir: string,
 *   routes: string[],
 *   combinations?: Array<{ viewport: 'desktop' | 'phone' | 'wide', mode: 'light' | 'dark' }>,
 *   exclude?: string,
 *   minMainWidth?: (viewportWidth: number) => number,
 * }} options `routes` are paths to open, appended to the preview URL
 *   (`/invoices`, `/#invoices`). `combinations` limits the widths and modes
 *   (every width in both modes by default). `exclude` is a selector for
 *   content the `h1` count and axe leave out, such as embedded examples.
 *   `minMainWidth` fails a page whose `<main>` is narrower than it returns
 *   for the viewport's width, which catches a layout that collapses into a
 *   column (`wide` is 2300px, for checking that on a large screen).
 * @returns {Promise<{ checked: number, problems: string[], summary: string }>}
 */
export async function checkRoutes({
  appDir,
  routes,
  combinations = ALL_COMBINATIONS,
  exclude,
  minMainWidth,
}) {
  const server = await preview(appDir)
  const browser = await chromium.launch()
  const problems = []
  let checked = 0

  try {
    for (const { viewport: viewportName, mode } of combinations) {
      const viewport = VIEWPORTS[viewportName]
      // The apps follow prefers-color-scheme until someone picks a mode.
      const context = await browser.newContext({
        colorScheme: mode,
        reducedMotion: 'reduce',
        viewport,
      })
      const page = await context.newPage()
      const errors = []
      page.on('console', message => {
        if (message.type() === 'error') errors.push(message.text().slice(0, 300))
      })
      page.on('pageerror', error => errors.push(String(error).slice(0, 300)))

      for (const route of routes) {
        const label = `${route} (${viewportName}, ${mode})`
        errors.length = 0
        await page.goto(`${server.url}${route}`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(300)

        const { headings, mainWidth, overflow } = await page.evaluate(
          excluded => ({
            headings: [...document.querySelectorAll('h1')].filter(
              heading => !excluded || !heading.closest(excluded)
            ).length,
            mainWidth: Math.round(
              document.querySelector('main')?.getBoundingClientRect().width ?? 0
            ),
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          }),
          exclude
        )
        if (headings !== 1) problems.push(`${label}: renders ${headings} h1 elements, expected 1`)
        if (overflow > 0) problems.push(`${label}: is ${overflow}px wider than the viewport`)
        if (minMainWidth) {
          const required = Math.round(minMainWidth(viewport.width))
          if (mainWidth < required) {
            problems.push(
              `${label}: its <main> is ${mainWidth}px wide, expected at least ${required}px; the layout may have collapsed into a column`
            )
          }
        }

        await page.addScriptTag({ content: axe.source })
        const violations = await page.evaluate(async excluded => {
          const result = await window.axe.run(excluded ? { exclude: [excluded] } : document, {
            resultTypes: ['violations'],
          })
          if (!excluded) return result.violations
          // axe still counts headings inside excluded content when it orders
          // the page's headings, so a heading that follows an example's own
          // h1 is reported out of order. Keep only the jumps the page made.
          const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')]
          const followsExcluded = selector => {
            const node = document.querySelector(selector)
            const index = headings.indexOf(node)
            return index > 0 && Boolean(headings[index - 1].closest(excluded))
          }
          return result.violations
            .map(violation =>
              violation.id === 'heading-order'
                ? {
                    ...violation,
                    nodes: violation.nodes.filter(node => !followsExcluded(node.target.join(' '))),
                  }
                : violation
            )
            .filter(violation => violation.nodes.length > 0)
        }, exclude)
        for (const violation of violations) {
          problems.push(
            `${label}: axe ${violation.id} (${violation.nodes.length} node(s)): ${violation.help}`
          )
        }
        for (const error of errors) problems.push(`${label}: console error: ${error}`)
        checked++
      }
      await context.close()
    }
  } finally {
    await browser.close()
    server.stop()
  }

  return {
    checked,
    problems,
    summary: `${routes.length} routes × ${combinations.length} width and mode combinations = ${checked} pages`,
  }
}
