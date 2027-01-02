import { act, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MediaLightbox } from './media-lightbox'
import type { MediaLightboxItem } from './types'

/** An iPhone-sized slide with a 3:2 photo fitted to its width. */
const VIEW = { height: 664, width: 390 }
let photo = { height: 260, width: 390 }
const CENTRE = { x: 195, y: 332 }

const items: MediaLightboxItem[] = [
  { alt: 'One', id: 'one', src: '/one.webp', title: 'One' },
  { alt: 'Two', id: 'two', src: '/two.webp', title: 'Two' },
]

const callbacks = { onIndexChange: vi.fn(), onOpenChange: vi.fn() }

let naturalWidth = 3900
/** Where the open animation still draws the photo, away from its place. */
let flying = { x: 0, y: 0 }
let reduced = false

beforeEach(() => {
  naturalWidth = 3900
  flying = { x: 0, y: 0 }
  photo = { height: 260, width: 390 }
  reduced = false
  callbacks.onIndexChange.mockClear()
  callbacks.onOpenChange.mockClear()
  vi.stubGlobal('matchMedia', (query: string) => ({
    addEventListener: () => {},
    addListener: () => {},
    dispatchEvent: () => false,
    matches: reduced && query.includes('prefers-reduced-motion'),
    media: query,
    onchange: null,
    removeEventListener: () => {},
    removeListener: () => {},
  }))
  const isZoomLayer = (element: Element) => element.matches('[data-slot="media-lightbox-zoom"]')
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (
    this: HTMLElement
  ) {
    return isZoomLayer(this) ? photo.width : VIEW.width
  })
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
    this: HTMLElement
  ) {
    return isZoomLayer(this) ? photo.height : VIEW.height
  })
  vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
    this: HTMLElement
  ) {
    return isZoomLayer(this) ? (VIEW.width - photo.width) / 2 : 0
  })
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (
    this: HTMLElement
  ) {
    return isZoomLayer(this) ? (VIEW.height - photo.height) / 2 : 0
  })
  vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockImplementation(() => naturalWidth)
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    if (!isZoomLayer(this)) {
      return new DOMRect(0, 0, VIEW.width, VIEW.height)
    }
    const { scale, x, y } = transformOf(this as HTMLElement)
    const width = photo.width * scale
    const height = photo.height * scale
    return new DOMRect(
      CENTRE.x + flying.x + x - width / 2,
      CENTRE.y + flying.y + y - height / 2,
      width,
      height
    )
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function transformOf(element: HTMLElement) {
  const match = /translate3d\((.+?)px, (.+?)px, 0(?:px)?\) scale\((.+?)\)/.exec(
    element.style.transform
  )
  return match
    ? { scale: Number(match[3]), x: Number(match[1]), y: Number(match[2]) }
    : { scale: 1, x: 0, y: 0 }
}

function layer(): HTMLElement {
  const element = document.querySelector<HTMLElement>(
    '[data-slot="media-lightbox-slide"]:not([inert]) [data-slot="media-lightbox-zoom"]'
  )
  if (!element) {
    throw new Error('zoom layer missing')
  }
  return element
}

const drawn = () => transformOf(layer())

let time = 1000
function touch(type: string, pointerId: number, x: number, y: number, elapsed = 16) {
  time += elapsed
  const event = new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y,
    isPrimary: pointerId === 1,
    pointerId,
    pointerType: 'touch',
  })
  Object.defineProperty(event, 'timeStamp', { value: time })
  act(() => {
    layer().dispatchEvent(event)
  })
}

function openLightbox() {
  render(<MediaLightbox index={0} items={items} open {...callbacks} />)
  return screen.getByRole('dialog')
}

/** Two fingers either side of the centre, spread to `scale`, still down. */
function pinchTo(scale: number) {
  touch('pointerdown', 1, CENTRE.x - 50, CENTRE.y)
  touch('pointerdown', 2, CENTRE.x + 50, CENTRE.y)
  touch('pointermove', 1, CENTRE.x - 50 * scale, CENTRE.y)
  touch('pointermove', 2, CENTRE.x + 50 * scale, CENTRE.y)
}

function zoomTo(scale: number) {
  pinchTo(scale)
  touch('pointerup', 2, CENTRE.x + 50 * scale, CENTRE.y)
  touch('pointerup', 1, CENTRE.x - 50 * scale, CENTRE.y)
}

describe('MediaLightbox zoom gestures', () => {
  it('rests in its own place when it opened from a thumbnail off to the side', () => {
    flying = { x: -150, y: 200 }
    openLightbox()
    flying = { x: 0, y: 0 }
    expect(drawn()).toEqual({ scale: 1, x: 0, y: 0 })
  })

  it('stops at the edges of the photo as it is fitted now, not as it opened', () => {
    photo = { height: 600, width: 390 }
    openLightbox()
    // The dock has been measured since, and the photo fitted above it.
    photo = { height: 400, width: 260 }
    zoomTo(2)
    act(() => {
      layer().dispatchEvent(
        new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaX: 5000, deltaY: 5000 })
      )
    })
    expect(drawn()).toEqual({ scale: 2, x: -(520 - 390) / 2, y: -(800 - 664) / 2 })
  })

  it('carries the photo with two fingers while it zooms', () => {
    openLightbox()
    pinchTo(2)
    expect(drawn()).toEqual({ scale: 2, x: 0, y: 0 })

    touch('pointermove', 1, CENTRE.x - 100 + 60, CENTRE.y)
    touch('pointermove', 2, CENTRE.x + 100 + 60, CENTRE.y)

    expect(drawn().scale).toBeCloseTo(2)
    expect(drawn().x).toBeCloseTo(60)
  })

  it('gives below fit, then springs back to it and hands the gallery its gestures', async () => {
    const dialog = openLightbox()
    pinchTo(0.6)
    expect(drawn().scale).toBeLessThan(1)
    expect(drawn().scale).toBeGreaterThan(0.6)

    touch('pointerup', 2, CENTRE.x + 30, CENTRE.y)
    touch('pointerup', 1, CENTRE.x - 30, CENTRE.y)

    await waitFor(() => {
      expect(drawn()).toEqual({ scale: 1, x: 0, y: 0 })
      expect(dialog).toHaveAttribute('data-zoomed', 'false')
    })
  })

  it('does not pull or dismiss under a vertical pinch', () => {
    const dialog = openLightbox()
    touch('pointerdown', 1, CENTRE.x, CENTRE.y - 150)
    touch('pointerdown', 2, CENTRE.x, CENTRE.y + 150)
    for (let step = 1; step <= 10; step += 1) {
      touch('pointermove', 1, CENTRE.x, CENTRE.y - 150 + step * 14)
      touch('pointermove', 2, CENTRE.x, CENTRE.y + 150 - step * 14)
    }
    touch('pointerup', 1, CENTRE.x, CENTRE.y - 10)
    touch('pointerup', 2, CENTRE.x, CENTRE.y + 10)

    expect(dialog).not.toHaveAttribute('data-pulling', 'true')
    expect(callbacks.onOpenChange).not.toHaveBeenCalled()
  })

  it('lets the finger that stays down go on panning after a pinch', () => {
    openLightbox()
    pinchTo(2.5)
    touch('pointerup', 2, CENTRE.x + 125, CENTRE.y)
    touch('pointermove', 1, CENTRE.x - 125 + 40, CENTRE.y)
    expect(drawn()).toEqual({ scale: 2.5, x: 40, y: 0 })
  })

  it('runs on after a flick and stops at the photo’s edge', async () => {
    openLightbox()
    zoomTo(2.5)
    touch('pointerdown', 1, 300, CENTRE.y)
    for (let step = 1; step <= 6; step += 1) {
      touch('pointermove', 1, 300 - step * 12, CENTRE.y)
    }
    const released = drawn().x
    expect(released).toBeCloseTo(-72)
    touch('pointerup', 1, 228, CENTRE.y)

    await waitFor(() => {
      expect(drawn().x).toBeLessThan(released - 50)
    })
    // (975 - 390) / 2: the trailing edge on the edge of the screen.
    expect(drawn().x).toBeGreaterThanOrEqual(-292.5 - 20)
  })

  it('stays put when the finger came to rest before it lifted', async () => {
    openLightbox()
    zoomTo(2.5)
    touch('pointerdown', 1, 300, CENTRE.y)
    touch('pointermove', 1, 240, CENTRE.y)
    touch('pointerup', 1, 240, CENTRE.y, 400)
    await new Promise(resolve => setTimeout(resolve, 80))
    expect(drawn().x).toBeCloseTo(-60)
  })

  it('stretches past the edge and springs back to it', async () => {
    openLightbox()
    zoomTo(2.5)
    touch('pointerdown', 1, 380, CENTRE.y)
    touch('pointermove', 1, 0, CENTRE.y)
    expect(drawn().x).toBeLessThan(-292.5)
    expect(drawn().x).toBeGreaterThan(-380)

    touch('pointerup', 1, 0, CENTRE.y, 400)
    await waitFor(() => {
      expect(drawn().x).toBeCloseTo(-292.5)
    })
  })

  it('keeps a photo that is shorter than the screen in its row while it pans sideways', () => {
    openLightbox()
    zoomTo(2)
    touch('pointerdown', 1, 300, CENTRE.y)
    touch('pointermove', 1, 250, CENTRE.y + 30)
    expect(drawn()).toEqual({ scale: 2, x: -50, y: 0 })
  })

  it('aims a double-tap with the scale the photo can actually reach', () => {
    reduced = true
    naturalWidth = photo.width * 1.8
    openLightbox()
    const tap = { x: CENTRE.x + 60, y: CENTRE.y }
    act(() => {
      layer().dispatchEvent(
        new MouseEvent('dblclick', {
          bubbles: true,
          cancelable: true,
          clientX: tap.x,
          clientY: tap.y,
        })
      )
    })
    const { scale, x } = drawn()
    expect(scale).toBeCloseTo(1.8)
    // The part of the photo that was under the finger still is.
    expect((60 - x) / scale).toBeCloseTo(60)
  })

  it('pans a zoomed photo with a plain wheel, and stops at the edge', () => {
    openLightbox()
    zoomTo(2.5)
    const wheel = (deltaX: number) => {
      const event = new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaX })
      act(() => {
        layer().dispatchEvent(event)
      })
      return event
    }
    expect(wheel(80).defaultPrevented).toBe(true)
    expect(drawn().x).toBeCloseTo(-80)
    wheel(2000)
    expect(drawn().x).toBeCloseTo(-292.5)
    expect(callbacks.onIndexChange).not.toHaveBeenCalled()
  })

  it('is not left zoomed when the gallery turns while a pinch springs back', async () => {
    const { rerender } = render(<MediaLightbox index={0} items={items} open {...callbacks} />)
    const dialog = screen.getByRole('dialog')
    zoomTo(0.6)
    expect(dialog).toHaveAttribute('data-zoomed', 'true')
    rerender(<MediaLightbox index={1} items={items} open {...callbacks} />)
    await waitFor(() => {
      expect(dialog).toHaveAttribute('data-zoomed', 'false')
    })
    expect(drawn()).toEqual({ scale: 1, x: 0, y: 0 })
  })

  it('keeps a zoom made with the other hand in the middle of a drag', () => {
    const dialog = openLightbox()
    zoomTo(2)
    touch('pointerdown', 1, 200, CENTRE.y)
    touch('pointermove', 1, 180, CENTRE.y)
    act(() => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: '+' }))
    })
    const { scale, x } = drawn()
    expect(scale).toBe(4)
    touch('pointermove', 1, 170, CENTRE.y)
    expect(drawn().scale).toBe(4)
    expect(drawn().x).toBeCloseTo(x - 10)
  })

  it('springs back a photo that two fingers moved without zooming', async () => {
    openLightbox()
    touch('pointerdown', 1, CENTRE.x - 50, CENTRE.y)
    touch('pointerdown', 2, CENTRE.x + 50, CENTRE.y)
    touch('pointermove', 1, CENTRE.x - 50, CENTRE.y + 80)
    touch('pointermove', 2, CENTRE.x + 50, CENTRE.y + 80)
    expect(drawn()).toEqual({ scale: 1, x: 0, y: 80 })
    touch('pointerup', 1, CENTRE.x - 50, CENTRE.y + 80)
    touch('pointerup', 2, CENTRE.x + 50, CENTRE.y + 80)
    expect(drawn().y).toBeGreaterThan(40)
    await waitFor(() => {
      expect(drawn()).toEqual({ scale: 1, x: 0, y: 0 })
    })
  })

  it('lands every release at once under reduced motion', () => {
    reduced = true
    const dialog = openLightbox()
    zoomTo(0.6)
    expect(drawn()).toEqual({ scale: 1, x: 0, y: 0 })
    expect(dialog).toHaveAttribute('data-zoomed', 'false')

    zoomTo(2.5)
    touch('pointerdown', 1, 300, CENTRE.y)
    for (let step = 1; step <= 6; step += 1) {
      touch('pointermove', 1, 300 - step * 12, CENTRE.y)
    }
    touch('pointerup', 1, 228, CENTRE.y)
    expect(drawn().x).toBeCloseTo(-72)
  })
})
