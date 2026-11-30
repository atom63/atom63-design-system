import { expect, test } from '@playwright/test'

/** The pages people land on, by the name their screenshots take. */
const PAGES = {
  landing: '/',
  installation: '/docs/installation',
  'theme-builder': '/themes',
  templates: '/blocks',
} as const

/** A phone, a laptop and a large desktop screen. */
const WIDTHS = [390, 1280, 2300] as const

for (const [name, route] of Object.entries(PAGES)) {
  for (const width of WIDTHS) {
    test(`${name} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      // Not `networkidle`: the templates page loads a live preview iframe per
      // template, which can keep the network busy past the test timeout on a
      // loaded runner. The screenshot is the first screen, above those
      // previews, and `toHaveScreenshot` waits until two shots match.
      await page.goto(route, { waitUntil: 'load' })
      await page.locator('h1').first().waitFor()
      // A string, because this config is type-checked without the DOM library.
      await page.evaluate('document.fonts.ready.then(() => true)')
      // The first screen: where a broken layout shows, and what stays stable
      // while the content further down changes.
      await expect(page).toHaveScreenshot(`${name}-${width}.png`)
    })
  }
}
