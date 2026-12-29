import { expect, type Page } from '@playwright/test'
import { openSet } from './theme-review'

/*
 * The corners the review page draws, measured. Two different tokens can both be valid and still
 * draw one role with two corners, and a stylesheet does not show it: it depends on the theme. A part
 * rounder than the box around it is a rule of `./optical.ts`.
 */

/** The parts that play one role, which take one corner in a theme. */
const ROLES = {
  dialog: ['dialog-popup', 'alert-dialog-popup', 'command-dialog-popup'],
  menu: ['context-menu-content', 'combobox-surface', 'dropdown-menu-content', 'select-surface'],
}

/* A string, because this config is type-checked without the DOM. */
const MEASURE = `(roles => {
  const corners = {}
  for (const row of document.querySelectorAll('[data-covers]')) {
    const theme = row.closest('[data-a63-theme]').dataset.a63Theme
    const frames = [...row.querySelectorAll('iframe')].flatMap(frame => frame.contentDocument?.body ?? [])
    for (const root of [row, ...frames]) {
      const { getComputedStyle, innerWidth } = root.ownerDocument.defaultView
      for (const [role, slots] of Object.entries(roles)) {
        for (const slot of slots) {
          for (const part of root.querySelectorAll('[data-slot="' + slot + '"]')) {
            if (!part.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
            // One that fills the screen is square on purpose.
            if (part.getBoundingClientRect().width >= innerWidth - 1) continue
            const drawn = ((corners[theme] ??= {})[role] ??= {})
            drawn[slot] = Math.round(Number.parseFloat(getComputedStyle(part).borderTopLeftRadius) * 10) / 10
          }
        }
      }
    }
  }
  return corners
})(${JSON.stringify(ROLES)})`

/** The corner each part of a role draws, by theme and role. */
type Corners = Record<string, Record<string, Record<string, number>>>

/** In each theme, the parts of a role draw one corner, on all of `sets`. */
export async function expectCornersByRole(page: Page, sets: string[]) {
  const drawn = new Map<string, Record<string, number>>()
  for (const set of sets) {
    await openSet(page, set, 'Light')
    for (const [theme, roles] of Object.entries(await page.evaluate<Corners>(MEASURE)))
      for (const [role, parts] of Object.entries(roles))
        drawn.set(`${theme} ${role}`, { ...drawn.get(`${theme} ${role}`), ...parts })
  }
  for (const [role, parts] of drawn) {
    const [first] = Object.values(parts)
    expect
      .soft(parts, `one corner for each ${role}`)
      .toEqual(Object.fromEntries(Object.keys(parts).map(part => [part, first])))
  }
  // A part that is renamed or leaves the page would drop out of the check without a word.
  const names = new Set([...drawn.values()].flatMap(parts => Object.keys(parts)))
  expect([...names].sort()).toEqual(Object.values(ROLES).flat().sort())
}
