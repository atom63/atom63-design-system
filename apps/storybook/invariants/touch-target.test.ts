/**
 * Touch-target invariant: on a touch screen every control answers a 44 × 44 press.
 *
 * Decision 2026-12-14 ("视觉跟语言，touch 只加点击区"): the input never changes what a control
 * looks like; on touch it widens where the control answers, to `--a63-control-min-target`
 * (44px, Apple HIG and WCAG 2.5.5). input-modality.test.ts holds the first half, that touch
 * draws nothing differently. This file holds the second: every Playground story is rendered at
 * phone width under `data-a63-input="touch"`, and every enabled control must answer a press 21px
 * out from its centre in each of the four directions, unless another control claims that point
 * first (the spacing exception of WCAG 2.5.8), the point is off the page or past the edge of a
 * scroller the control scrolls in, or the control sits
 * inline in a sentence. A text field counts as answering where its box takes the press and
 * focuses the field (Input and InputGroup do), as a native field's label does. A region that is focusable only so the keyboard can scroll it (a scroll
 * viewport, a tab panel) is not a press target and is left out.
 */
import { composeStories } from '@storybook/react-vite'
import { createElement, type ComponentType } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import { freezeMotion } from '../.storybook/stable-media'
import {
  INTERACTIVE_SELECTOR,
  PHONE_VIEWPORT,
  describeElement,
  isDisabled,
  isInlineInText,
  isVisible,
} from '../craft/rules'

freezeMotion()

type StoryModule = Parameters<typeof composeStories>[0]

const storyModules = import.meta.glob<StoryModule>(
  '../../../packages/ui-react/src/components/*/*.stories.tsx',
  { eager: true }
)

/** Half the 44px touch target, less a pixel of rounding. */
const HALF_TARGET = 21

/** Press targets: what INTERACTIVE_SELECTOR finds, less regions focusable only to scroll. */
const PRESS_TARGET = INTERACTIVE_SELECTOR.split(', ')
  .filter(selector => !selector.startsWith('[tabindex]'))
  .join(', ')

const stories = Object.entries(storyModules)
  .flatMap(([file, module]) => {
    const slug = /components\/([^/]+)\/\1\.stories\.tsx$/.exec(file)?.[1]
    const composed = composeStories(module)
    const story = (composed.Playground ?? composed.Default) as ComponentType | undefined
    return slug && story ? [{ slug, story }] : []
  })
  .sort((a, b) => a.slug.localeCompare(b.slug))

/**
 * What takes a press for itself: another control, a slider's track (a press anywhere along it
 * moves the thumb there), and a dialog or popup drawn over the control (Base UI marks every
 * positioned popup with `data-side`).
 */
const PRESS_OWNER = `${INTERACTIVE_SELECTOR}, [data-slot="slider-control"], [role="dialog"], [role="alertdialog"], [data-side]`

/** Controls a press focuses: a field's box may take the press for it and move focus in. */
const TEXT_ENTRY = 'input, textarea, [contenteditable=""], [contenteditable="true"]'

/** Whether a press at (x, y) on `hit` focuses the text field `element` (its box forwards the press). */
function pressFocuses(element: Element, hit: Element, x: number, y: number): boolean {
  if (!element.matches(TEXT_ENTRY)) return false
  ;(document.activeElement as HTMLElement | null)?.blur()
  const init = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }
  hit.dispatchEvent(new PointerEvent('pointerdown', { ...init, pointerType: 'touch' }))
  hit.dispatchEvent(new MouseEvent('mousedown', init))
  const focused = document.activeElement === element
  ;(element as HTMLElement).blur()
  return focused
}

/**
 * The part of the screen the control can be pressed in: the window, cut down to every ancestor
 * that scrolls on an axis it overflows on. A title bar pinned to the top of a scrolling screen
 * has nothing above it to press.
 */
function scrollport(element: Element): {
  top: number
  right: number
  bottom: number
  left: number
} {
  const port = { top: 0, right: window.innerWidth, bottom: window.innerHeight, left: 0 }
  for (let node = element.parentElement; node; node = node.parentElement) {
    const style = getComputedStyle(node)
    const box = node.getBoundingClientRect()
    const scrolls = (overflow: string) => overflow === 'auto' || overflow === 'scroll'
    if (scrolls(style.overflowY) && node.scrollHeight > node.clientHeight) {
      port.top = Math.max(port.top, box.top)
      port.bottom = Math.min(port.bottom, box.bottom)
    }
    if (scrolls(style.overflowX) && node.scrollWidth > node.clientWidth) {
      port.left = Math.max(port.left, box.left)
      port.right = Math.min(port.right, box.right)
    }
  }
  return port
}

/** The sides on which a 44 × 44 target centred on the control does not answer for it, with what answers instead. */
function shortSides(element: Element): string[] {
  const box = element.getBoundingClientRect()
  const cx = box.left + box.width / 2
  const cy = box.top + box.height / 2
  const centre = document.elementFromPoint(cx, cy)
  if (!centre || !element.contains(centre)) return []
  const sides: [string, number, number][] = [
    ['start', cx - HALF_TARGET, cy],
    ['end', cx + HALF_TARGET, cy],
    ['top', cx, cy - HALF_TARGET],
    ['bottom', cx, cy + HALF_TARGET],
  ]
  const page = scrollport(element)
  return sides.flatMap(([side, x, y]) => {
    if (x < page.left || y < page.top || x > page.right || y > page.bottom) return []
    const hit = document.elementFromPoint(x, y)
    if (hit && element.contains(hit)) return []
    const owner = hit?.closest(PRESS_OWNER)
    if (owner && owner !== element && !owner.contains(element)) return []
    if (hit && pressFocuses(element, hit, x, y)) return []
    return [`${side} (${hit ? describeElement(hit) : 'nothing'})`]
  })
}

describe('touch targets reach 44 × 44', () => {
  for (const { slug, story } of stories)
    it(slug, async () => {
      await page.viewport(PHONE_VIEWPORT.width, PHONE_VIEWPORT.height)
      document.documentElement.setAttribute('data-a63-input', 'touch')
      const frame = document.createElement('div')
      frame.style.padding = '48px 24px'
      document.body.append(frame)
      const root = createRoot(frame)
      try {
        flushSync(() => root.render(createElement(story)))
        await new Promise(requestAnimationFrame)
        await new Promise(requestAnimationFrame)
        const short = [...frame.querySelectorAll(PRESS_TARGET)].flatMap(element => {
          if (!isVisible(element) || isDisabled(element) || isInlineInText(element)) return []
          // A story may pin a scope to the pointer input (Button's matrix of languages and inputs).
          if (element.closest('[data-a63-input]')?.getAttribute('data-a63-input') !== 'touch')
            return []
          const sides = shortSides(element)
          return sides.length ? [`${describeElement(element)}: short on ${sides.join(', ')}`] : []
        })
        expect(short, slug).toEqual([])
      } finally {
        root.unmount()
        document.body.replaceChildren()
        document.documentElement.removeAttribute('data-a63-input')
      }
    })
})
