import { globSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, type Page, test } from '@playwright/test'
import { applySettings, EXTREMES, MODES, openSet, SETS } from './theme-review'

/*
 * The theme review page draws every component of every package in every theme. Its unit test finds
 * a component no row names; this one opens the page and finds a row that names a component without
 * drawing it, then compares what the rows look like.
 */

type Binding = {
  parts?: Record<string, string | { at?: string }>
  recipe: string
  root: string | string[]
}

/** The selectors a binding draws, without its pseudo-elements. A root can be a name no element has. */
function bindingSelectors({ parts = {}, root }: Binding): string[] {
  const roots = [root].flat()
  const drawn = Object.values(parts).flatMap(part =>
    typeof part === 'string' ? roots.map(selector => selector + part) : (part.at ?? [])
  )
  return [...roots, ...drawn].filter(selector => !selector.includes('::'))
}

/** What each component draws, from the bindings its stylesheets are generated from. */
function componentSelectors(): Map<string, string> {
  const packages = path.resolve(import.meta.dirname, '../../../packages')
  const selectors = new Map<string, string>()
  for (const file of globSync('*/src/**/*.binding.json', { cwd: packages })) {
    const binding = JSON.parse(readFileSync(path.join(packages, file), 'utf8')) as Binding
    const name = path.basename(path.dirname(binding.recipe))
    const drawn = bindingSelectors(binding).join(', ')
    const known = selectors.get(name)
    selectors.set(name, known ? `${known}, ${drawn}` : drawn)
  }
  return selectors
}

const SELECTORS = componentSelectors()

/*
 * Every component a row names but doesn't draw. One drawn by another's recipe has no binding, so
 * its slot names it. Read in the page in one pass: asking for each one
 * on its own took minutes. A string, because this config is type-checked without the DOM library.
 */
const FIND_MISSING = `(selectors => {
  const missing = []
  for (const row of document.querySelectorAll('[data-covers]')) {
    const frame = row.querySelector('iframe[src^="/preview/screen/"]')
    const scope = frame ? frame.contentDocument : row
    for (const component of row.dataset.covers.split(' ').filter(Boolean)) {
      const drawn = [...scope.querySelectorAll(selectors[component] ?? '[data-slot*="' + component + '"]')]
      if (!drawn.some(element => element.checkVisibility() && element.getClientRects().length > 0)) {
        missing.push(row.parentElement.getAttribute('aria-label') + ': ' + component)
      }
    }
  }
  return missing
})(${JSON.stringify(Object.fromEntries(SELECTORS))})`

/*
 * Text a box cuts off: a line that starts or ends past the edge of an ancestor that clips. The
 * widest face of the four themes is the one that runs out of room, and nobody looks at every row
 * in every theme. A row that scrolls or shows an ellipsis on purpose says so (`cuts`); a full screen is a small phone in a frame, where a list scrolls.
 */
const FIND_CUT_TEXT = `(() => {
  const cut = new Set()
  for (const row of document.querySelectorAll('[data-covers]:not([data-cuts])')) {
    const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT)
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      if (!text.data.trim() || !text.parentElement.checkVisibility({ opacityProperty: true })) continue
      const range = document.createRange()
      range.selectNodeContents(text)
      const line = range.getBoundingClientRect()
      for (let box = text.parentElement; box && box !== row; box = box.parentElement) {
        const style = getComputedStyle(box)
        if (style.overflowX === 'visible' && style.overflowY === 'visible') continue
        const edge = box.getBoundingClientRect()
        // Text for screen readers only.
        if (edge.width <= 1 || edge.height <= 1) break
        // A line box is taller than its letters, so a trimmed one can reach a little past the edge.
        const down = Math.max(edge.top - line.top, line.bottom - edge.bottom)
        const across = Math.max(edge.left - line.left, line.right - edge.right)
        if (down > 4 || across > 1) {
          cut.add(row.parentElement.getAttribute('aria-label') + ': ' + text.data.trim().slice(0, 40))
          break
        }
      }
    }
  }
  return [...cut]
})()`

/** Each section of the set, against its baseline. */
async function compareSections(page: Page, variant: string) {
  // Each frame's dialog focuses itself; which one ends up with the ring is a race.
  await page.evaluate('document.activeElement?.blur(); window.focus()')
  for (const section of await page.locator('section[id]:has([data-covers])').all()) {
    const id = await section.getAttribute('id')
    await expect.soft(section).toHaveScreenshot(`theme-review-${id}-${variant}.png`, {
      maxDiffPixels: 40,
      stylePath: path.join(import.meta.dirname, 'screenshot.css'),
      // Playwright's 0.2 lets a border go from grey 90% to 83%, and red to orange. This one catches
      // a step of the neutral ramp; the shots are taken and compared in one container.
      threshold: 0.02,
      timeout: 30_000,
    })
  }
}

async function expectNoCutText(page: Page) {
  // Polled: a popup follows its trigger a moment after the window is resized.
  await expect.soft
    .poll(() => page.evaluate(FIND_CUT_TEXT), {
      message: 'text cut off by its box (or give the row `cuts`)',
      timeout: 10_000,
    })
    .toEqual([])
}

for (const { title } of SETS) {
  for (const mode of MODES) {
    test(`${title}, ${mode.toLowerCase()}`, async ({ page }) => {
      test.setTimeout(120_000)
      await openSet(page, title, mode)
      await expect
        .poll(() => page.evaluate(FIND_MISSING), {
          message: 'components a row names but does not draw',
          timeout: 30_000,
        })
        .toEqual([])
      await expectNoCutText(page)
      await compareSections(page, mode.toLowerCase())
    })
  }
}

for (const { mode, name, settings } of EXTREMES)
  test(`Components, ${name} settings`, async ({ page }) => {
    test.setTimeout(120_000)
    await openSet(page, 'Components', mode)
    await applySettings(page, settings)
    await expectNoCutText(page)
    await compareSections(page, name)
  })
