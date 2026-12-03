/**
 * Hit-area invariant: a small control's pointer target is centred on the
 * control, left to right and right to left alike.
 *
 * Controls smaller than the target minimum grow their hit area with an
 * absolutely positioned pseudo-element (Button, Checkbox, Radio, Switch,
 * Toggle, Slider thumb, Badge, Dialog close, toast buttons). `inset: 50%` with
 * a `min-width` over-constrains that box; right to left the browser then drops
 * `left` instead of `right`, and the area slid off the control, entirely
 * beside an icon button. Every Playground story is rendered in both directions,
 * and each small control is probed outward from its centre with
 * `elementFromPoint`: the distance it still answers must match on both sides.
 */
import { composeStories } from '@storybook/react-vite'
import { createElement, type ComponentType } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import { freezeMotion } from '../.storybook/stable-media'
import { INTERACTIVE_SELECTOR, isDisabled, isVisible } from '../craft/rules'

freezeMotion()

type StoryModule = Parameters<typeof composeStories>[0]

const storyModules = import.meta.glob<StoryModule>(
  '../../../packages/ui-react/src/components/*/*.stories.tsx',
  { eager: true }
)

/** How far past each edge of the control to probe, in px. */
const REACH = 32
/** Sub-pixel rounding allowance between the two sides. */
const TOLERANCE = 2

/** How far from the centre the control still answers on one side, or null when a neighbour covers it first. */
function extent(element: Element, cx: number, cy: number, side: -1 | 1): number | null {
  const half = element.getBoundingClientRect().width / 2
  let reach = 0
  for (let d = 1; d <= half + REACH; d++) {
    const hit = document.elementFromPoint(cx + side * d, cy)
    if (hit && element.contains(hit)) {
      reach = d
      continue
    }
    const owner = hit?.closest(INTERACTIVE_SELECTOR)
    if (owner && owner !== element && !owner.contains(element)) return null
    break
  }
  return reach
}

const stories = Object.entries(storyModules)
  .flatMap(([file, module]) => {
    const slug = /components\/([^/]+)\/\1\.stories\.tsx$/.exec(file)?.[1]
    const composed = composeStories(module)
    const story = (composed.Playground ?? composed.Default) as ComponentType | undefined
    return slug && story ? [{ slug, story }] : []
  })
  .sort((a, b) => a.slug.localeCompare(b.slug))

describe('hit areas', () => {
  for (const { slug, story } of stories) {
    for (const dir of ['ltr', 'rtl'] as const) {
      it(`${slug} (${dir})`, async () => {
        await page.viewport(1024, 768)
        document.documentElement.setAttribute('dir', dir)
        const host = document.createElement('div')
        document.body.append(host)
        const root = createRoot(host)
        try {
          flushSync(() => root.render(createElement(story)))
          await new Promise(requestAnimationFrame)
          await new Promise(requestAnimationFrame)
          const lopsided: string[] = []
          for (const element of document.body.querySelectorAll(INTERACTIVE_SELECTOR)) {
            if (!isVisible(element) || isDisabled(element)) continue
            const box = element.getBoundingClientRect()
            if (box.width >= 40 || box.width < 4) continue
            const cx = box.left + box.width / 2
            const cy = box.top + box.height / 2
            if (cx - box.width / 2 - REACH < 0 || cx + box.width / 2 + REACH > window.innerWidth)
              continue
            const centre = document.elementFromPoint(cx, cy)
            if (!centre || !element.contains(centre)) continue
            const start = extent(element, cx, cy, -1)
            const end = extent(element, cx, cy, 1)
            if (start == null || end == null) continue
            if (Math.abs(start - end) > TOLERANCE) {
              const name =
                element.getAttribute('aria-label') ?? element.textContent?.trim().slice(0, 24)
              lopsided.push(
                `${element.getAttribute('data-slot') ?? element.tagName.toLowerCase()} "${name}": reaches ${start}px left of centre, ${end}px right`
              )
            }
          }
          expect(lopsided, `${slug} (${dir})`).toEqual([])
        } finally {
          root.unmount()
          document.body.replaceChildren()
          document.documentElement.removeAttribute('dir')
        }
      })
    }
  }
})
