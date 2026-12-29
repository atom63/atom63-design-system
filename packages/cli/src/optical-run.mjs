/**
 * `atom63 optical <url>`: opens a page with the project's own Playwright, measures it
 * (./optical.mjs) and, with `--shots`, saves the pictures a person or a reviewer judges.
 */
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import process from 'node:process'

import { AtomError } from './core.mjs'
import { measureOptical, opticalRules } from './optical.mjs'

const VIEWS = {
  phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, scale: 3 },
  desktop: { viewport: { width: 1440, height: 900 }, scale: 2 },
}
/** The crops of a window: small enough that a 2px miss shows in a picture scaled to fit. */
const CROP = { width: 480, height: 300 }

function loadChromium() {
  const require = createRequire(path.join(process.cwd(), 'package.json'))
  for (const name of ['playwright', '@playwright/test', 'playwright-core']) {
    try {
      return require(name).chromium
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error
    }
  }
  throw new AtomError(
    'optical.missing_dependency',
    'atom63 optical opens the page with Playwright, which this project does not have. Install it: pnpm add -D playwright'
  )
}

/** The window in equal parts, each at most the size of a crop. */
function cropsOf({ width, height }) {
  const columns = Math.ceil(width / CROP.width)
  const rows = Math.ceil(height / CROP.height)
  return Array.from({ length: rows * columns }, (_, index) => ({
    x: (index % columns) * (width / columns),
    y: Math.floor(index / columns) * (height / rows),
    width: width / columns,
    height: height / rows,
  }))
}

async function open(browser, { scale, ...view }, colorScheme, url) {
  const context = await browser.newContext({
    ...view,
    colorScheme,
    deviceScaleFactor: scale,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  try {
    await page.goto(url, { waitUntil: 'load' })
  } catch (error) {
    throw new AtomError(
      'optical.unreachable',
      `Cannot open ${url}: ${error.message.split('\n')[0]}`
    )
  }
  // An icon or a font that is still on its way moves what stands beside it.
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {})
  // An app that starts in one mode, whatever the system says, is put in this one.
  await page.evaluate(mode => {
    const root = document.documentElement
    root.classList.toggle('dark', mode === 'dark')
    root.classList.toggle('light', mode === 'light')
    root.style.colorScheme = mode
    return document.fonts.ready.then(() => true)
  }, colorScheme)
  return page
}

export async function optical({ url, margin, scope, ignore, shots: folder }) {
  // PW_CHROMIUM: a Chromium to use where Playwright's own is not installed.
  const browser = await loadChromium().launch({ executablePath: process.env.PW_CHROMIUM })
  const findings = []
  const shots = []
  try {
    for (const [name, view] of Object.entries(VIEWS)) {
      // The mode moves nothing, so light is measured; both are looked at.
      for (const mode of folder ? ['light', 'dark'] : ['light']) {
        const page = await open(browser, view, mode, url)
        if (mode === 'light') {
          const options = { scope, ignore, margin: name === 'phone' ? margin : undefined }
          for (const finding of await page.evaluate(measureOptical, options))
            findings.push({ view: name, ...finding })
        }
        if (folder) {
          mkdirSync(folder, { recursive: true })
          const save = async (file, clip) => {
            shots.push(path.join(folder, file))
            await page.screenshot({ path: shots.at(-1), clip })
          }
          await save(`${name}-${mode}.png`)
          for (const [index, clip] of cropsOf(view.viewport).entries())
            await save(`${name}-${mode}-${index + 1}.png`, clip)
        }
        await page.context().close()
      }
    }
  } finally {
    await browser.close()
  }
  return {
    type: 'optical.report',
    data: { url, views: Object.keys(VIEWS), findings, rules: opticalRules, shots },
  }
}
