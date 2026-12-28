import { expect, test } from '@playwright/test'

const MANIFEST = '**/build-manifest.json*'
const TITLE = 'A new version is available'

test('an open tab says nothing while the deploy it runs is live', async ({ page }) => {
  const checked = page.waitForResponse(MANIFEST)
  await page.goto('/docs/installation')
  const manifest: unknown = await (await checked).json()
  expect(manifest).toEqual({ buildId: expect.any(String) })
  await page.waitForTimeout(500)
  await expect(page.getByText(TITLE)).toHaveCount(0)
})

test('an open tab offers a newer deploy, and closing it puts that one off', async ({ page }) => {
  let live = 'next-deploy'
  await page.route(MANIFEST, route => route.fulfill({ json: { buildId: live } }))
  await page.goto('/docs/installation')
  const offer = page.getByText(TITLE)
  await expect(offer).toBeVisible()

  await page.getByRole('button', { name: 'Close toast' }).press('Enter')
  await expect(offer).toHaveCount(0)

  // Showing the tab again checks again. A string, because this config is type-checked without the DOM library.
  const showTab = "document.dispatchEvent(new Event('visibilitychange'))"
  const checked = page.waitForResponse(MANIFEST)
  await page.evaluate(showTab)
  await checked
  await page.waitForTimeout(500)
  await expect(offer).toHaveCount(0)

  live = 'the-deploy-after'
  await page.evaluate(showTab)
  await expect(offer).toBeVisible()
})
