import { measureOptical, type OpticalRule } from '@atom63/cli/optical'
import { expect, type Page } from '@playwright/test'

/*
 * The small misses a person sees at once and lint cannot, measured on every row of the review page
 * and in every screen it frames: content off the shared edge, icons and labels off centre, buttons
 * too close, a part rounder than its box. `atom63 optical` measures an app's pages the same way.
 */

/** Left out: the name over each row, a row that cuts on purpose, and parts that break a rule by design. */
const IGNORE = [
  '[data-cuts]',
  '[data-covers] > p:first-child',
  // Two sizes side by side, to compare them.
  '[data-covers="button"]',
  // A mark on the crossing of two grid lines, so it stands on both sides of the edge.
  '[data-slot="grid-crosshair"]',
].join(', ')

/**
 * Found when the check came in and waiting for a fix, by set. An entry that no longer happens fails
 * too, so none outlives its fix.
 */
const WAITING: Record<string, string[]> = {
  // The label and the description of an Item group start 3px after the words of its items.
  Parts: ['aqua', 'macos', 'modern', 'retro', 'terminal', 'windows'].flatMap(theme => [
    `${theme}: edge, item-group-description "Messages stay here for 30 days." starts 16px in, the page 13px`,
    `${theme}: edge, item-group-label "Inbox" starts 16px in, the page 13px`,
  ]),
  // The icon of the dialog stands above the middle of its title.
  'Full screen': ['aqua', 'macos', 'windows'].map(
    theme =>
      `${theme} inform-dialog: label, dialog-title "Before you continue" stands 2.1px below the middle of the icon beside it`
  ),
}

const CORNER: OpticalRule[] = ['corner']

/** Every near miss on the open set, as `theme: rule, part, what is off`. */
export async function expectOpticalPolish(page: Page, set: string, rules?: OpticalRule[]) {
  const scopes = await page.evaluate<{ scope: string; theme: string }[]>(
    `[...document.querySelectorAll('[data-covers]')].map((row, index) => {
      row.dataset.opticalRow = index
      return { scope: '[data-optical-row="' + index + '"]', theme: row.closest('[data-a63-theme]').dataset.a63Theme }
    })`
  )
  const found = new Set<string>()
  const add = (theme: string, findings: ReturnType<typeof measureOptical>) => {
    for (const { detail, rule, where } of findings)
      found.add(`${theme}: ${rule}, ${where} ${detail}`)
  }
  for (const { scope, theme } of scopes) {
    add(theme, await page.evaluate(measureOptical, { ignore: IGNORE, rules, scope }))
    // What a row is left out for has nothing to do with its corners.
    add(theme, await page.evaluate(measureOptical, { rules: CORNER, scope }))
  }
  for (const frame of page.frames()) {
    const url = new URL(frame.url())
    if (url.pathname.startsWith('/preview/screen/'))
      add(
        `${url.searchParams.get('theme')} ${url.pathname.split('/').at(-1)}`,
        await frame.evaluate(measureOptical, { ignore: IGNORE, rules })
      )
  }
  const waiting = (WAITING[set] ?? []).filter(
    line => !rules || rules.some(rule => line.includes(`: ${rule}, `))
  )
  expect.soft([...found].sort(), 'near misses').toEqual(waiting.sort())
}
