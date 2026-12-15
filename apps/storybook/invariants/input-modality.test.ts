/**
 * Input-modality invariant: touch adds hit area, never visual size.
 *
 * Decision 2026-12-14 ("视觉跟语言，touch 只加点击区"): the design language and form factor own
 * what a control looks like; the input only widens where it answers a pointer. Before #816,
 * `pointer: coarse` raised the rendered floors, so on a phone Menu and Select rows grew to 44px
 * with web-sized type, Sidebar rows went from 32 to 44 and the Tabs size ramp collapsed (#801).
 * #816 guarded the stylesheets by reading their text; this file holds the rendered result.
 *
 * Every Playground story is rendered at phone width with `data-a63-input="pointer"` and again
 * with `"touch"`:
 * - the two render the same pixels, within antialiasing (a hit area is transparent, and a
 *   scroller's bleed for it is padding taken back with a negative margin, so neither paints or
 *   moves anything);
 * - no element that paints (a fill, an edge, a shadow or text) changes size, which also holds
 *   what shows only later: a scrollbar thumb drew 8px wide with a mouse and 12px on touch.
 */
import { composeStories } from '@storybook/react-vite'
import { createElement, type ComponentType } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import { freezeMotion, pinRemoteImages, settleMedia } from '../.storybook/stable-media'
import { PHONE_VIEWPORT, describeElement, isVisible } from '../craft/rules'

freezeMotion()
// A remote image (Avatar's pravatar.cc photo) can arrive between the two shots and swap out
// a fallback; pin it to the local placeholder the visual and craft setups use.
pinRemoteImages()

type StoryModule = Parameters<typeof composeStories>[0]

const storyModules = import.meta.glob<StoryModule>(
  '../../../packages/ui-react/src/components/*/*.stories.tsx',
  { eager: true }
)

/** Sub-pixel layout noise allowed between the two inputs. */
const TOLERANCE = 0.5

const stories = Object.entries(storyModules)
  .flatMap(([file, module]) => {
    const slug = /components\/([^/]+)\/\1\.stories\.tsx$/.exec(file)?.[1]
    const composed = composeStories(module)
    const story = (composed.Playground ?? composed.Default) as ComponentType | undefined
    return slug && story ? [{ slug, story }] : []
  })
  .sort((a, b) => a.slug.localeCompare(b.slug))

const frames = async () => {
  await new Promise(requestAnimationFrame)
  await new Promise(requestAnimationFrame)
}

const setInput = async (input: 'pointer' | 'touch') => {
  document.documentElement.setAttribute('data-a63-input', input)
  await frames()
}

/** A channel difference a person can't see: antialiasing that moves with a layer change. */
const INVISIBLE = 8

/** Waits until every image in the story has loaded or failed, so both shots show the same. */
const imagesSettled = (host: Element) =>
  Promise.all(
    [...host.querySelectorAll('img')].map(image =>
      image.complete
        ? undefined
        : new Promise(resolve => {
            image.addEventListener('load', resolve, { once: true })
            image.addEventListener('error', resolve, { once: true })
          })
    )
  )

const shot = (element: Element) => page.screenshot({ element, save: false })

/**
 * The pointer shot, once the story has stopped changing: two shots in a row that match. A
 * component that swaps content after a preload (Avatar shows its fallback until its image has
 * loaded) would otherwise be caught mid-swap, and the touch shot taken after it would differ.
 */
async function settledShot(host: Element, frame: Element): Promise<string> {
  let previous = await shot(frame)
  for (let attempt = 0; attempt < 5; attempt++) {
    await settleMedia()
    await imagesSettled(host)
    await frames()
    const next = await shot(frame)
    if (next === previous) return next
    previous = next
  }
  return previous
}

async function pixels(base64: string): Promise<ImageData> {
  const response = await fetch(`data:image/png;base64,${base64}`)
  const bitmap = await createImageBitmap(await response.blob())
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('no 2d context')
  context.drawImage(bitmap, 0, 0)
  return context.getImageData(0, 0, bitmap.width, bitmap.height)
}

/** How many pixels differ visibly between two shots (all of them if the sizes differ). */
async function differingPixels(a: string, b: string): Promise<number> {
  if (a === b) return 0
  const [first, second] = await Promise.all([pixels(a), pixels(b)])
  if (first.width !== second.width || first.height !== second.height)
    return Math.max(first.width * first.height, second.width * second.height)
  let count = 0
  for (let i = 0; i < first.data.length; i += 4)
    for (let c = 0; c < 3; c++)
      if (Math.abs((first.data[i + c] ?? 0) - (second.data[i + c] ?? 0)) > INVISIBLE) {
        count++
        break
      }
  return count
}

const clear = (color: string) => color === 'transparent' || /rgba\(.*,\s*0\)$/.test(color)

/** Whether an element draws anything of its own: a fill, an edge, a shadow or text. */
function paints(element: Element): boolean {
  const style = getComputedStyle(element)
  if (!clear(style.backgroundColor) || style.backgroundImage !== 'none') return true
  if (style.boxShadow !== 'none') return true
  for (const side of ['top', 'right', 'bottom', 'left'] as const)
    if (
      Number.parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0 &&
      style.getPropertyValue(`border-${side}-style`) !== 'none' &&
      !clear(style.getPropertyValue(`border-${side}-color`))
    )
      return true
  return [...element.childNodes].some(
    node => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim() !== ''
  )
}

/** Every element's rendered size, in document order. */
const sizes = (host: Element) =>
  [...host.querySelectorAll('*')].map(element => {
    const { width, height } = element.getBoundingClientRect()
    return { element, width, height }
  })

describe('touch adds hit area, never visual size', () => {
  for (const { slug, story } of stories)
    it(slug, async () => {
      await page.viewport(PHONE_VIEWPORT.width, PHONE_VIEWPORT.height)
      // Padded, so a story's negative margins can't move the page and the shot's origin with it.
      const frame = document.createElement('div')
      frame.style.padding = '48px 0'
      frame.style.display = 'flow-root'
      const host = document.createElement('div')
      frame.append(host)
      document.body.append(frame)
      const root = createRoot(host)
      try {
        await setInput('pointer')
        flushSync(() => root.render(createElement(story)))
        await frames()
        await imagesSettled(host)
        const pointerShot = await settledShot(host, frame)
        const pointer = sizes(host)
        await setInput('touch')
        const touch = sizes(host)
        const touchShot = await shot(frame)

        const differing = await differingPixels(pointerShot, touchShot)
        // An element that paints changed size: visible once it shows (a scrollbar while scrolling).
        const resized = pointer.flatMap(({ element, width, height }, index) => {
          const after = touch[index]
          if (!after || after.element !== element || !paints(element)) return []
          if (
            Math.abs(after.width - width) <= TOLERANCE &&
            Math.abs(after.height - height) <= TOLERANCE
          )
            return []
          return [
            `${describeElement(element)} paints at ${width.toFixed(1)} × ${height.toFixed(1)}, ${after.width.toFixed(1)} × ${after.height.toFixed(1)} on touch`,
          ]
        })
        expect(resized, slug).toEqual([])
        if (differing) {
          // Name the elements whose box changed, to say where to look.
          const changed = pointer.flatMap(({ element, width, height }, index) => {
            const after = touch[index]
            if (!after || after.element !== element || !isVisible(element)) return []
            if (
              Math.abs(after.width - width) <= TOLERANCE &&
              Math.abs(after.height - height) <= TOLERANCE
            )
              return []
            return [
              `${describeElement(element)}: ${width.toFixed(1)} × ${height.toFixed(1)} → ${after.width.toFixed(1)} × ${after.height.toFixed(1)}`,
            ]
          })
          expect([`touch drew ${differing} pixels differently`, ...changed], slug).toEqual([])
        }
      } finally {
        root.unmount()
        document.body.replaceChildren()
        document.documentElement.removeAttribute('data-a63-input')
      }
    })
})
