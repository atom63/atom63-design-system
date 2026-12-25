import { readdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'

/*
 * A component page draws its spec: a pin on every part of the anatomy and a picture of every state,
 * found through the binding the stylesheet is generated from. This opens each page and names a part
 * no pin found, a state no element is in, and a sample cut by its frame, so a renamed class or a
 * state that stops being drawn fails here instead of leaving a wrong picture. The unit tests in
 * `src/components/figures` check that every component has figures at all.
 */

const slugs = readdirSync(new URL('../src/demos', import.meta.url))
  .filter(file => file.endsWith('.figures.tsx'))
  .map(file => file.replace('.figures.tsx', ''))

/* A string, because this config is type-checked without the DOM library. */
const READ_FIGURES = `(() => {
  const stages = [...document.querySelectorAll('.docs-figure-stage')]
  const name = stage => stage.dataset.stateStage ?? 'anatomy'
  return {
    cut: stages
      .filter(stage => stage.scrollWidth > stage.clientWidth + 1 || stage.scrollHeight > stage.clientHeight + 1)
      .map(name),
    drawn: stages.length > 0 && stages.some(stage => stage.matches('[data-anatomy-figure]')),
    partsMissing: stages.flatMap(stage => (stage.dataset.anatomyMissing ?? '').split(' ').filter(Boolean)),
    statesNotDrawn: stages.filter(stage => stage.dataset.stateDrawn === 'false').map(name),
  }
})()`

// Marquee and Text Ticker have a pause button only while they move.
test.use({ reducedMotion: 'no-preference' })

for (const slug of slugs) {
  test(`${slug} draws its anatomy and states`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(`/components/${slug}`)
    await expect
      .poll(() => page.evaluate(READ_FIGURES), { timeout: 15_000 })
      .toEqual({ cut: [], drawn: true, partsMissing: [], statesNotDrawn: [] })
    // An open demo must leave the reader at the top of the page.
    expect(await page.evaluate('document.activeElement?.tagName')).toBe('BODY')
    expect(errors).toEqual([])
  })
}
