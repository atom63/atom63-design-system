import { expect, test } from '@playwright/test'

/** The pages people land on, by the name their screenshots take. */
const PAGES = {
  landing: '/',
  installation: '/start/start-installation',
  'theme-builder': '/themes/theme-builder',
  templates: '/patterns/pattern-templates',
} as const

/** A phone, a laptop and a large desktop screen. */
const WIDTHS = [390, 1280, 2300] as const

for (const [name, route] of Object.entries(PAGES)) {
  for (const width of WIDTHS) {
    test(`${name} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(route, { waitUntil: 'networkidle' })
      await page.locator('h1').first().waitFor()
      // A string, because this config is type-checked without the DOM library.
      await page.evaluate('document.fonts.ready.then(() => true)')
      // The first screen: where a broken layout shows, and what stays stable
      // while the content further down changes.
      await expect(page).toHaveScreenshot(`${name}-${width}.png`)
    })
  }
}
