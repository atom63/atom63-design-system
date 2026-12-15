/**
 * Forced-colors invariant: a chosen item still looks chosen in forced colours
 * (Windows High Contrast), where the browser replaces every author colour,
 * background image and shadow with a few system colours.
 *
 * A selection drawn only as a fill, a tint or a shadow disappears there
 * (#287, 09a3299b). Every story is rendered with forced colours emulated; for
 * a few unselected tabs, radios and toggle buttons in it, the item is captured
 * before and after it is chosen, with the pointer away and focus cleared, and
 * the two captures must differ.
 *
 * Forced colours also draw a backplate in the window colour behind every run of
 * text whose element keeps `forced-color-adjust: auto`. Text set in the
 * selection text colour on a selection fill sits on that backplate, the window
 * colour, and disappears. So every element painted with the selection fill
 * that holds text, at rest and after each item is chosen, must opt out of the
 * adjustment (`forced-color-adjust: none`) and paint its own system colours.
 */
import { composeStories } from '@storybook/react-vite'
import { createElement, type ComponentType } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'

import { freezeMotion } from '../.storybook/stable-media'
import { isDisabled, isVisible } from '../craft/rules'

freezeMotion()

declare module 'vitest/browser' {
  interface BrowserCommands {
    emulateForcedColors(active: boolean): Promise<void>
    movePointerAway(): Promise<void>
  }
}

type StoryModule = Parameters<typeof composeStories>[0]

const storyModules = import.meta.glob<StoryModule>(
  '../../../packages/ui-react/src/components/*/*.stories.tsx',
  { eager: true }
)

const SELECTABLE = [
  '[role="tab"][aria-selected="false"]',
  '[role="radio"][aria-checked="false"]',
  'button[aria-pressed="false"]',
].join(', ')

const stories = Object.entries(storyModules)
  .flatMap(([file, module]) => {
    const slug = /components\/([^/]+)\/\1\.stories\.tsx$/.exec(file)?.[1]
    if (!slug) return []
    return Object.entries(composeStories(module)).map(([name, story]) => ({
      slug: `${slug} ${name}`,
      story: story as ComponentType,
    }))
  })
  .sort((a, b) => a.slug.localeCompare(b.slug))

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

/** Items chosen across every story, so a sweep that finds nothing to choose fails. */
let chosen = 0

async function capture(element: Element): Promise<string> {
  await commands.movePointerAway()
  ;(document.activeElement as HTMLElement | null)?.blur()
  await nextFrame()
  await nextFrame()
  return page.screenshot({ element, save: false, base64: true }) as unknown as Promise<string>
}

/** The computed colour of a system colour keyword, read off a probe that opts out of forcing. */
function systemColor(keyword: string): string {
  const probe = document.createElement('div')
  probe.style.cssText = `forced-color-adjust: none; background-color: ${keyword}`
  document.body.append(probe)
  const color = getComputedStyle(probe).backgroundColor
  probe.remove()
  return color
}

/** Elements on the selection fill whose own text would sit on the window-colour backplate. */
function hiddenOnSelection(): string[] {
  const selection = systemColor('Highlight')
  return [...document.body.querySelectorAll<HTMLElement>('*')]
    .filter(element => {
      if (!isVisible(element)) return false
      const style = getComputedStyle(element)
      if (style.backgroundColor !== selection || style.forcedColorAdjust === 'none') return false
      // `forced-color-adjust` inherits, so text anywhere inside sits on the backplate.
      return Boolean(element.textContent?.trim())
    })
    .map(
      element => `"${label(element)}" (${element.className}) hides its text behind the backplate`
    )
}

function label(element: Element) {
  return (element.getAttribute('aria-label') ?? element.textContent ?? '').trim().slice(0, 24)
}

describe('selection in forced colours', () => {
  beforeAll(() => commands.emulateForcedColors(true))
  afterAll(async () => {
    await commands.emulateForcedColors(false)
    expect(chosen, 'items chosen across the stories').toBeGreaterThan(100)
  })

  for (const { slug, story } of stories) {
    it(slug, async () => {
      await page.viewport(1024, 768)
      const host = document.createElement('div')
      document.body.append(host)
      const root = createRoot(host)
      try {
        flushSync(() => root.render(createElement(story)))
        await nextFrame()
        await nextFrame()
        const invisible: string[] = [...hiddenOnSelection()]
        const targets = [...document.body.querySelectorAll(SELECTABLE)]
          .filter(element => isVisible(element) && !isDisabled(element))
          // A Rating star is a radio, but it is drawn filled whenever the value
          // reaches it, chosen or not: choosing 1 of 3 empties stars 2 and 3.
          .filter(element => !element.closest('[data-slot="rating"]'))
          .slice(0, 3)
        for (const target of targets) {
          if (!target.isConnected) continue
          const before = await capture(target)
          await userEvent.click(target, { timeout: 2_000 })
          const selected =
            target.getAttribute('aria-selected') === 'true' ||
            target.getAttribute('aria-checked') === 'true' ||
            target.getAttribute('aria-pressed') === 'true'
          if (!selected) continue
          chosen++
          const after = await capture(target)
          if (after === before) invisible.push(`"${label(target)}" looks the same chosen and not`)
          invisible.push(...hiddenOnSelection())
        }
        expect(invisible, slug).toEqual([])
      } finally {
        root.unmount()
        document.body.replaceChildren()
      }
    })
  }
})
