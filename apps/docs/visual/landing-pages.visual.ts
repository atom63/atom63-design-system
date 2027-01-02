import { measureOptical, type OpticalOptions } from '@atom63/cli/optical'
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
      // Wait for `load`, not `networkidle`: the Blocks page holds one lazy preview iframe per
      // template, each a full docs app (~1,500 requests in all), and on a busy runner they kept
      // the network from going quiet for 30s. Every page is prerendered, so the first screen is
      // in the HTML; the heading and the fonts below, and the screenshot's own wait for two
      // identical frames, cover hydration.
      await page.goto(route, { waitUntil: 'load' })
      await page.locator('h1').first().waitFor()
      // A string, because this config is type-checked without the DOM library.
      await page.evaluate('document.fonts.ready.then(() => true)')
      // Its knob and switch are drawn after the page loads, over a picture of the same. A runner
      // draws them without a graphics card, which took over 5s on a busy one.
      if (name === 'landing') {
        await expect(page.locator('.landing-deck canvas[data-drawn]')).toHaveCount(2, {
          timeout: 20_000,
        })
      }
      // The first screen: where a broken layout shows, and what stays stable
      // while the content further down changes.
      await expect(page).toHaveScreenshot(`${name}-${width}.png`)
    })
  }
}

/* The logo and the menu button have a 44px hit area. What is drawn in it stands on the page margin. */
const HEADER: OpticalOptions = { margin: 16, rules: ['edge'], scope: '.docs-header' }

for (const width of [320, 390]) {
  test(`the header keeps the page margin at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/components/button')
    await page.locator('h1').first().waitFor()
    await expect.poll(() => page.evaluate(measureOptical, HEADER)).toEqual([])
    // `edge` reads the start of a row, not its end.
    const icon = page
      .getByRole('button', { name: 'Toggle navigation' })
      .locator('span[aria-hidden]')
    const box = await icon.boundingBox()
    expect(width - (box ? box.x + box.width : 0)).toBeCloseTo(16, 0)
  })
}
