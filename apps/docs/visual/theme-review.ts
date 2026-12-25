import type { Page } from '@playwright/test'

/* The theme review page, as the checks in this folder open it. */

export const MODES = ['Light', 'Dark'] as const

/** A set of the page. Every component of `Components` has a `Themes` story with its own baseline. */
export const SETS = [
  { compare: false, title: 'Components' },
  { compare: true, title: 'Parts' },
  { compare: true, title: 'Panels' },
  { compare: true, title: 'Media' },
  { compare: true, title: 'MDX' },
  { compare: true, title: 'Widgets' },
  { compare: true, title: 'Inform' },
  { compare: true, title: 'Full screen' },
] as const

export async function openSet(page: Page, set: string, mode: string) {
  // The rows need no network: a favicon that loads one day and not the next is not a change.
  await page.route(
    url => url.hostname !== '127.0.0.1',
    route => route.abort()
  )
  await page.setViewportSize({ height: 1000, width: 1600 })
  await page.goto('/themes/review', { waitUntil: 'load' })
  await page.getByRole('radiogroup', { name: 'Mode' }).getByRole('radio', { name: mode }).click()
  await page
    .getByRole('radiogroup', { name: 'Components' })
    .getByRole('radio', { exact: true, name: set })
    .click()
  await page.locator('[data-covers]').first().waitFor()
  await page.evaluate('document.fonts.ready.then(() => true)')
  // The docs scroll inside the window and a shot can't reach past it, so fit the window to the set.
  const height = await page.evaluate<number>(
    `Math.ceil(document.querySelector('section[id]:last-of-type').getBoundingClientRect().bottom)`
  )
  await page.setViewportSize({ height: height + 500, width: 1600 })
}
