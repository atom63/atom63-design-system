import path from 'node:path'
import { expect, type Page, test } from '@playwright/test'
import { expectCornersByRole } from './corners'
import { expectOpticalPolish } from './optical'
import { applySettings, EXTREMES, MODES, openSet, SETS, SHOOT_TIMEOUT } from './theme-review'

/*
 * The theme review page draws every component of every package in every theme. Its unit test finds
 * a component no row names; this one opens the page and finds a row that names a component without
 * drawing it, then compares what the rows look like.
 */

/*
 * Text a box cuts off: a line that starts or ends past the edge of an ancestor that clips. The
 * widest face of the themes is the one that runs out of room, and nobody looks at every row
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

/*
 * An icon no stylesheet sizes keeps the width its library gives it (24px), which is larger than
 * the text beside it. Its width follows the attribute; one a component sizes stays as it is.
 */
const FIND_UNSIZED_ICONS = `(() => {
  const unsized = new Set()
  for (const icon of document.querySelectorAll('[data-covers] svg.lucide')) {
    if (!icon.checkVisibility()) continue
    const attribute = icon.getAttribute('width')
    const before = Number.parseFloat(getComputedStyle(icon).width)
    icon.setAttribute('width', String(Number(attribute) + 40))
    const after = Number.parseFloat(getComputedStyle(icon).width)
    icon.setAttribute('width', attribute)
    if (after > before) {
      const row = icon.closest('[data-covers]')
      unsized.add(row.dataset.covers + ': ' + icon.getAttribute('class'))
    }
  }
  return [...unsized]
})()`

/*
 * A part stacked above the sticky layer (20) with nothing between it and the page that keeps its
 * order in: it is drawn over an app's sticky bar. Isolate the component's root. The cursor label
 * of a card follows the pointer over its neighbours, so it leaves its card on purpose.
 */
const FIND_LEAKING_LAYERS = `(() => {
  const keepsOrder = element => {
    const style = getComputedStyle(element)
    return style.isolation === 'isolate' || style.position === 'fixed' || style.position === 'sticky' ||
      (style.zIndex !== 'auto' && style.position !== 'static') || style.opacity !== '1' ||
      ['transform', 'translate', 'scale', 'rotate', 'filter', 'backdropFilter'].some(name => style[name] !== 'none')
  }
  const leaking = new Set()
  for (const row of document.querySelectorAll('[data-covers]')) {
    for (const part of row.querySelectorAll('*:not([data-slot="card-cursor-label"])')) {
      const style = getComputedStyle(part)
      if (!(Number(style.zIndex) > 20) || style.position === 'static') continue
      let box = part.parentElement
      while (box !== row && !keepsOrder(box)) box = box.parentElement
      if (box === row) leaking.add(row.dataset.covers + ': ' + part.getAttribute('class'))
    }
  }
  return [...leaking]
})()`

const FIND_CUT_SECTIONS = `[...document.querySelectorAll('section[id]:has([data-covers])')]
  .filter(section => section.getBoundingClientRect().bottom > innerHeight || section.getBoundingClientRect().top < 0)
  .map(section => section.id)`

/** Each section of the set, against its baseline. */
async function compareSections(page: Page, variant: string) {
  // Each frame's dialog focuses itself; which one ends up with the ring is a race.
  await page.evaluate('document.activeElement?.blur(); window.focus()')
  // A section taller than the window would be recorded without its end, and compare as if whole.
  expect.soft(await page.evaluate(FIND_CUT_SECTIONS), 'sections past the window').toEqual([])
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
      test.setTimeout(SHOOT_TIMEOUT)
      await openSet(page, title, mode)
      await expectNoCutText(page)
      expect.soft(await page.evaluate(FIND_UNSIZED_ICONS), 'icons no stylesheet sizes').toEqual([])
      expect
        .soft(await page.evaluate(FIND_LEAKING_LAYERS), 'parts stacked over a sticky bar')
        .toEqual([])
      // The mode moves nothing.
      if (mode === 'Light') await expectOpticalPolish(page, title)
      await compareSections(page, mode.toLowerCase())
    })
  }
}

for (const { mode, name, settings } of EXTREMES)
  test(`Components, ${name} settings`, async ({ page }) => {
    test.setTimeout(SHOOT_TIMEOUT)
    await openSet(page, 'Components', mode)
    await applySettings(page, settings)
    await expectNoCutText(page)
    await expectOpticalPolish(page, 'Components', ['corner'])
    await compareSections(page, name)
  })

test('One corner for each role', async ({ page }) => {
  test.setTimeout(SHOOT_TIMEOUT)
  await expectCornersByRole(page, ['Components', 'Full screen'])
})
