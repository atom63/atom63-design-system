import type { Page } from '@playwright/test'

/* The theme review page, as the checks in this folder open it. */

export const MODES = ['Light', 'Dark'] as const

/** A set of the page. */
export const SETS = [
  { title: 'Components' },
  { title: 'Parts' },
  { title: 'Panels' },
  { title: 'Media' },
  { title: 'MDX' },
  { title: 'Widgets' },
  { title: 'Inform' },
  { title: 'Full screen' },
] as const

/** The docs scroll inside the window and a shot can't reach past it, so fit the window to the set. */
async function fitWindow(page: Page) {
  await page.evaluate('document.fonts.ready.then(() => true)')
  const height = await page.evaluate<number>(
    `Math.ceil(document.querySelector('section[id]:last-of-type').getBoundingClientRect().bottom)`
  )
  await page.setViewportSize({ height: height + 500, width: 1600 })
}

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
  await fitWindow(page)
}

/**
 * Two people who changed everything: one small, square and dense, one large and round. Every other
 * shot is taken at the default settings, so a component that breaks away from them shows up here.
 */
export const EXTREMES = [
  {
    mode: 'Light',
    name: 'dense',
    settings: {
      '--a63-surface-tint': '100%',
      'data-a63-brand': 'rose',
      'data-a63-density': 'compact',
      'data-a63-font': 'mono',
      'data-a63-panel': 'translucent',
      'data-a63-radius': 'none',
      'data-a63-surface': 'sand',
      'data-a63-type-scale': 'compact',
    },
  },
  {
    mode: 'Dark',
    name: 'large',
    settings: {
      '--a63-surface-tint': '50%',
      'data-a63-brand': 'green',
      'data-a63-font': 'serif',
      'data-a63-radius': 'round',
      'data-a63-surface': 'mauve',
      'data-a63-type-scale': 'large',
    },
  },
] as const

/** Sets axes on the page the way `applyPersonalization` does, then fits the window again. */
export async function applySettings(page: Page, settings: Readonly<Record<string, string>>) {
  await page.evaluate(`for (const [name, value] of Object.entries(${JSON.stringify(settings)}))
    name.startsWith('--') ? document.documentElement.style.setProperty(name, value) : document.documentElement.setAttribute(name, value)`)
  await fitWindow(page)
}
