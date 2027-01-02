/**
 * Opens every route of a built app with `vite preview`, at a desktop and a
 * phone width in light and dark mode, and reports axe violations, console
 * errors, a page without exactly one `h1`, a page wider than the viewport, and
 * a scroller that scrolls on past the end of its content (see
 * `measureDeadScroll`). check:starter runs it on the app kind.
 *
 * Needs Playwright's Chromium, and `vite` resolvable from `appDir`.
 *
 * check:docs-routes runs it on the docs site, at fewer combinations and
 * leaving out the component examples a page shows (Storybook checks those).
 */
import { createServer } from 'node:net'
import { availableParallelism } from 'node:os'
import process from 'node:process'

import axe from 'axe-core'
import { chromium } from 'playwright'

import axeContrast from './axe-contrast.json' with { type: 'json' }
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

export async function preview(appDir) {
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

/** Empty scroll past the end of the content that a page may have, in px. */
const DEAD_SCROLL_TOLERANCE = 24

/**
 * Runs in the page. For the document and every element that scrolls
 * vertically, compares how far it scrolls with where its content ends, and
 * returns the scrollers that scroll more than `tolerance` px past it.
 *
 * A sticky or fixed element is drawn where it sticks, but a sticky one still
 * takes its place in the flow: laid out below a full-height sibling, it adds
 * its own height of empty scroll at the end of the page while its box stays
 * on screen. So content is measured from the boxes of the elements that
 * scroll with it, leaving sticky and fixed ones (and what they hold) out,
 * which is what makes that empty space show up here.
 */
function measureDeadScroll(tolerance) {
  const describe = element => {
    if (element === document.scrollingElement) return 'the document'
    const name = element.tagName.toLowerCase()
    const classes = [...element.classList].slice(0, 3).join('.')
    return classes ? `${name}.${classes}` : name
  }
  const scrollers = [
    document.scrollingElement,
    ...[...document.querySelectorAll('body *')].filter(element => {
      const { overflowY } = getComputedStyle(element)
      return overflowY === 'auto' || overflowY === 'scroll'
    }),
  ].filter(element => element && element.scrollHeight > element.clientHeight + 1)

  const found = []
  for (const scroller of scrollers) {
    const isDocument = scroller === document.scrollingElement
    const origin = isDocument
      ? -window.scrollY
      : scroller.getBoundingClientRect().top + scroller.clientTop - scroller.scrollTop
    let contentEnd = 0
    const walk = parent => {
      for (const child of parent.children) {
        const style = getComputedStyle(child)
        if (style.display === 'none' || style.position === 'sticky' || style.position === 'fixed') {
          continue
        }
        const box = child.getBoundingClientRect()
        if (box.width > 0 || box.height > 0) contentEnd = Math.max(contentEnd, box.bottom - origin)
        // A clipped child's own content does not reach this scroller.
        if (style.overflowY === 'visible') walk(child)
      }
    }
    walk(isDocument ? document.body : scroller)
    const dead = Math.round(scroller.scrollHeight - Math.max(contentEnd, scroller.clientHeight))
    if (dead > tolerance) found.push({ scroller: describe(scroller), dead })
  }
  return found
}

/**
 * Runs in the page. Waits until five looks in a row, a frame and 50 ms apart,
 * find no running animation that ends and no change in the DOM, for at most 10 s.
 * axe reads a text halfway through its fade as low contrast, and while the table
 * of contents trigger swaps its label it holds both. Looks, not elapsed time: on a
 * busy runner one long task makes any quiet period pass while the swap is still
 * about to start. DOM changes, because a spring driven from script is not in
 * `getAnimations`.
 */
async function settleAnimations() {
  const deadline = performance.now() + 10000
  const running = () =>
    document
      .getAnimations()
      .some(
        animation =>
          animation.playState === 'running' &&
          Number.isFinite(animation.effect?.getComputedTiming().endTime)
      )
  let changed = false
  const observer = new MutationObserver(() => {
    changed = true
  })
  observer.observe(document.body, {
    attributes: true,
    characterData: true,
    childList: true,
    subtree: true,
  })
  let quietLooks = 0
  while (quietLooks < 5 && performance.now() < deadline) {
    await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 50)))
    quietLooks = changed || running() ? 0 : quietLooks + 1
    changed = false
  }
  observer.disconnect()
}

/**
 * Opens one route in `page` and returns its problems: the h1 count, a page
 * wider than the viewport, empty scroll past the content, a collapsed <main>,
 * axe violations and console errors.
 */
async function checkPage({
  page,
  errors,
  label,
  url,
  viewport,
  exclude,
  excludeHeadings,
  minMainWidth,
}) {
  const problems = []
  errors.length = 0
  // Wait for the network to go quiet, but not forever: with several pages open
  // at once, a page that loads hundreds of chunks (the block gallery) can take
  // longer than a navigation timeout to get there. It is checked either way.
  await page.goto(url, { waitUntil: 'load', timeout: 60_000 })
  await page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {})
  // A page that renders its content after the network goes quiet (a long page
  // such as the changelog) can still be empty after a fixed delay when the
  // runner is busy, so wait for its h1 first. A page that never renders one
  // gets past the wait and fails the h1 count below.
  await page
    .waitForFunction(
      excluded =>
        [...document.querySelectorAll('h1')].some(
          heading => !excluded || !heading.closest(excluded)
        ),
      excludeHeadings,
      { timeout: 10_000 }
    )
    .catch(() => {})
  await page.waitForTimeout(300)
  await page.evaluate(settleAnimations)

  const { headings, mainWidth, overflow } = await page.evaluate(
    excluded => ({
      headings: [...document.querySelectorAll('h1')].filter(
        heading => !excluded || !heading.closest(excluded)
      ).length,
      mainWidth: Math.round(document.querySelector('main')?.getBoundingClientRect().width ?? 0),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }),
    excludeHeadings
  )
  if (headings !== 1) problems.push(`${label}: renders ${headings} h1 elements, expected 1`)
  if (overflow > 0) problems.push(`${label}: is ${overflow}px wider than the viewport`)
  for (const { scroller, dead } of await page.evaluate(measureDeadScroll, DEAD_SCROLL_TOLERANCE)) {
    problems.push(
      `${label}: ${scroller} scrolls ${dead}px past the end of its content; an in-flow sticky element is probably laid out below it`
    )
  }
  if (minMainWidth) {
    const required = Math.round(minMainWidth(viewport.width))
    if (mainWidth < required) {
      problems.push(
        `${label}: its <main> is ${mainWidth}px wide, expected at least ${required}px; the layout may have collapsed into a column`
      )
    }
  }

  await page.addScriptTag({ content: axe.source })
  // The docs site renders in Modern, which draws shadcn's greys (axe-contrast.json).
  await page.evaluate(checks => window.axe.configure({ checks }), axeContrast.checks)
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
  return problems
}

/** Pages checked at once: one per core, up to the 4 a CI runner has. More starve a heavy page past its load timeout. */
const DEFAULT_CONCURRENCY = Math.max(1, Math.min(4, availableParallelism()))

const ALL_COMBINATIONS = ['desktop', 'phone'].flatMap(viewport =>
  MODES.map(mode => ({ mode, viewport }))
)

/**
 * @param {{
 *   appDir: string,
 *   routes: string[],
 *   combinations?: Array<{ viewport: 'desktop' | 'phone' | 'wide', mode: 'light' | 'dark' }>,
 *   exclude?: string,
 *   excludeHeadings?: string,
 *   minMainWidth?: (viewportWidth: number) => number,
 *   concurrency?: number,
 * }} options `routes` are paths to open, appended to the preview URL
 *   (`/invoices`, `/#invoices`). `combinations` limits the widths and modes
 *   (every width in both modes by default). `exclude` is a selector for
 *   content the `h1` count and axe leave out, such as embedded examples.
 *   `excludeHeadings` replaces it for the `h1` count, where axe should still
 *   read some of that content.
 *   `minMainWidth` fails a page whose `<main>` is narrower than it returns
 *   for the viewport's width, which catches a layout that collapses into a
 *   column (`wide` is 2300px, for checking that on a large screen).
 *   `concurrency` is how many pages are open at once (ROUTE_CHECK_CONCURRENCY
 *   overrides the default); problems are reported in route order either way.
 * @returns {Promise<{ checked: number, problems: string[], summary: string }>}
 */
export async function checkRoutes({
  appDir,
  routes,
  combinations = ALL_COMBINATIONS,
  exclude,
  excludeHeadings = exclude,
  minMainWidth,
  concurrency = Number(process.env.ROUTE_CHECK_CONCURRENCY) || DEFAULT_CONCURRENCY,
}) {
  const server = await preview(appDir)
  const browser = await chromium.launch()
  /* Each page's problems, by combination and route, so the report keeps route order. */
  const found = combinations.map(() => routes.map(() => []))
  let checked = 0

  try {
    // Every combination and route is an independent page load, so a few pages
    // run at once, each in a browser context of its own. A page spends most of
    // its time waiting (network idle, the settle delay, axe), so this cuts the
    // wall time several fold on a CI runner's 4 cores.
    const jobs = combinations.flatMap((combination, c) =>
      routes.map((route, r) => ({ c, r, route }))
    )
    let next = 0
    const worker = async () => {
      const contexts = new Map()
      try {
        while (next < jobs.length) {
          const { c, r, route } = jobs[next++]
          const { viewport: viewportName, mode } = combinations[c]
          const viewport = VIEWPORTS[viewportName]
          let entry = contexts.get(c)
          if (!entry) {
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
            entry = { context, page, errors }
            contexts.set(c, entry)
          }
          found[c][r] = await checkPage({
            ...entry,
            label: `${route} (${viewportName}, ${mode})`,
            url: `${server.url}${route}`,
            viewport,
            exclude,
            excludeHeadings,
            minMainWidth,
          })
          checked++
        }
      } finally {
        for (const { context } of contexts.values()) await context.close()
      }
    }
    await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, worker))
  } finally {
    await browser.close()
    server.stop()
  }
  const problems = found.flat(2)

  return {
    checked,
    problems,
    summary: `${routes.length} routes × ${combinations.length} width and mode combinations = ${checked} pages`,
  }
}
