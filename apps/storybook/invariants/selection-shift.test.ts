/**
 * Selection-shift invariant: choosing an item does not move or resize the
 * items around it.
 *
 * A selected tab, segment or toggle that turns bold, gains a border or grows
 * its padding pushes its neighbours sideways at the moment of the click, so
 * the next target is no longer under the pointer (#415, steady selected
 * weight). Every story is rendered; each unselected tab, radio and
 * toggle button in it is clicked, and every such item's box must stay where
 * it was to within half a pixel.
 */
import { composeStories } from '@storybook/react-vite'
import { createElement, type ComponentType } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterAll, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { freezeMotion } from '../.storybook/stable-media'
import { isDisabled, isVisible } from '../craft/rules'

freezeMotion()

type StoryModule = Parameters<typeof composeStories>[0]

const storyModules = import.meta.glob<StoryModule>(
  '../../../packages/ui-react/src/components/*/*.stories.tsx',
  { eager: true }
)

/** Items whose selection is a state of the item itself, read from ARIA. */
const SELECTABLE = [
  '[role="tab"][aria-selected="false"]',
  '[role="radio"][aria-checked="false"]',
  'button[aria-pressed="false"]',
].join(', ')
const ALL_SELECTABLE = '[role="tab"], [role="radio"], button[aria-pressed]'

/** Half a pixel: sub-pixel rounding, not a visible shift. */
const TOLERANCE = 0.5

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

/** Clicks made across every story, so a sweep that finds nothing to select fails. */
let clicks = 0

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

interface Box {
  left: number
  top: number
  width: number
  height: number
}

/**
 * The element's box in the content of its scroll container, so a list that
 * scrolls the chosen item into view (an overflowing tab row) does not count
 * as a shift: only a change in size or in place within the list does.
 */
function measure(element: Element): Box {
  const box = element.getBoundingClientRect()
  let left = box.left
  let top = box.top
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    left += parent.scrollLeft
    top += parent.scrollTop
  }
  return { left, top, width: box.width, height: box.height }
}

function boxes(): Map<Element, Box> {
  return new Map(
    [...document.body.querySelectorAll(ALL_SELECTABLE)]
      .filter(isVisible)
      .map(element => [element, measure(element)])
  )
}

function label(element: Element) {
  return (element.getAttribute('aria-label') ?? element.textContent ?? '').trim().slice(0, 24)
}

describe('selection shift', () => {
  afterAll(() => {
    expect(clicks, 'selectable items clicked across the stories').toBeGreaterThan(100)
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
        const shifts: string[] = []
        // Click at most a few items per story; each click is one sample.
        const targets = [...document.body.querySelectorAll(SELECTABLE)]
          .filter(element => isVisible(element) && !isDisabled(element))
          .slice(0, 4)
        for (const target of targets) {
          if (!target.isConnected) continue
          const before = boxes()
          await userEvent.click(target, { timeout: 2_000 })
          clicks++
          await nextFrame()
          await nextFrame()
          for (const [element, box] of before) {
            if (!element.isConnected) continue
            const after = measure(element)
            const moved =
              Math.abs(after.left - box.left) > TOLERANCE ||
              Math.abs(after.width - box.width) > TOLERANCE ||
              Math.abs(after.top - box.top) > TOLERANCE ||
              Math.abs(after.height - box.height) > TOLERANCE
            if (moved) {
              shifts.push(
                `selecting "${label(target)}" moved "${label(element)}" ` +
                  `from ${Math.round(box.left)},${Math.round(box.top)} ${box.width.toFixed(1)}×${box.height.toFixed(1)} ` +
                  `to ${Math.round(after.left)},${Math.round(after.top)} ${after.width.toFixed(1)}×${after.height.toFixed(1)}`
              )
            }
          }
        }
        expect(shifts, slug).toEqual([])
      } finally {
        root.unmount()
        document.body.replaceChildren()
      }
    })
  }
})
