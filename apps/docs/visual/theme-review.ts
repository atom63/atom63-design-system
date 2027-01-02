import { globSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, type Page } from '@playwright/test'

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

/*
 * A row draws its component once per theme, so the page takes longer to shoot with each theme:
 * recording the largest set in five of them takes more than two minutes.
 */
const THEMES_DIR = path.resolve(import.meta.dirname, '../../../packages/design/tokens/themes')
export const SHOOT_TIMEOUT = readdirSync(THEMES_DIR).length * 60_000

/*
 * The docs scroll inside the window and a shot can't reach past it, so fit the window to the set. A
 * row that takes the focus scrolls the page to itself, so measure from the title, not the window.
 */
async function fitWindow(page: Page) {
  await page.evaluate('document.fonts.ready.then(() => true)')
  const height = await page.evaluate<number>(
    `Math.ceil(document.querySelector('section[id]:last-of-type').getBoundingClientRect().bottom - document.querySelector('h1').getBoundingClientRect().top)`
  )
  await page.setViewportSize({ height: height + 500, width: 1600 })
}

type Binding = {
  parts?: Record<string, string | { at?: string }>
  recipe: string
  root: string | string[]
}

/** The selectors a binding draws, without its pseudo-elements. A root can be a name no element has. */
function bindingSelectors({ parts = {}, root }: Binding): string[] {
  const roots = [root].flat()
  const drawn = Object.values(parts).flatMap(part =>
    typeof part === 'string' ? roots.map(selector => selector + part) : (part.at ?? [])
  )
  return [...roots, ...drawn].filter(selector => !selector.includes('::'))
}

/** What each component draws, from the bindings its stylesheets are generated from. */
function componentSelectors(): Map<string, string> {
  const packages = path.resolve(import.meta.dirname, '../../../packages')
  const selectors = new Map<string, string>()
  for (const file of globSync('*/src/**/*.binding.json', { cwd: packages })) {
    const binding = JSON.parse(readFileSync(path.join(packages, file), 'utf8')) as Binding
    const name = path.basename(path.dirname(binding.recipe))
    const drawn = bindingSelectors(binding).join(', ')
    const known = selectors.get(name)
    selectors.set(name, known ? `${known}, ${drawn}` : drawn)
  }
  return selectors
}

const SELECTORS = componentSelectors()

/*
 * Every component a row names but doesn't draw. One drawn by another's recipe has no binding, so
 * its slot names it. Read in the page in one pass: asking for each one
 * on its own took minutes. A string, because this config is type-checked without the DOM library.
 */
const FIND_MISSING = `(selectors => {
  const missing = []
  for (const row of document.querySelectorAll('[data-covers]')) {
    const frame = row.querySelector('iframe[src^="/preview/screen/"]')
    const scope = frame ? frame.contentDocument : row
    for (const component of row.dataset.covers.split(' ').filter(Boolean)) {
      const drawn = [...scope.querySelectorAll(selectors[component] ?? '[data-slot*="' + component + '"]')]
      if (!drawn.some(element => element.checkVisibility() && element.getClientRects().length > 0)) {
        missing.push(row.parentElement.getAttribute('aria-label') + ': ' + component)
      }
    }
  }
  return missing
})(${JSON.stringify(Object.fromEntries(SELECTORS))})`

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
  // A dialog or a full screen in its frame opens a moment after the row around it.
  // "Full screen" loads a frame for every row in every theme, which takes a busy runner about a minute.
  await expect
    .poll(() => page.evaluate(FIND_MISSING), {
      message: 'components a row names but does not draw',
      timeout: 150_000,
    })
    .toEqual([])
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
