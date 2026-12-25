import { act, fireEvent, render, screen } from '@testing-library/react'
import { createPortal } from 'react-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MediaLightbox } from './media-lightbox'
import { SlideMedia } from './slide-media'
import type { MediaLightboxItem } from './types'

/*
 * Regressions found through atom63-creative's board, which worked around each
 * of these: #544 (swipe, chevrons below `md`, key scope, counter contrast),
 * #514 (portrait video) and #406 (no error state for a failed photo).
 */

const one: MediaLightboxItem = { alt: 'One', id: 'one', src: '/one.webp', title: 'One' }
const two: MediaLightboxItem = { alt: 'Two', id: 'two', src: '/two.webp', title: 'Two' }
const video: MediaLightboxItem = {
  alt: 'Clip',
  id: 'clip',
  kind: 'video',
  sources: [{ src: '/portrait-720x1280.mp4' }],
  title: 'Clip',
}
const page: MediaLightboxItem = {
  alt: 'Page',
  id: 'page',
  render: <p>A page</p>,
  title: 'Page',
}

function dockWrapper(): HTMLElement {
  const dock = document.querySelector('[data-slot="media-lightbox-dock"]')?.parentElement
    ?.parentElement
  if (!dock) throw new Error('Expected the dock overlay wrapper.')
  return dock as HTMLElement
}

afterEach(() => {
  vi.useRealTimers()
})

describe('MediaLightbox keys with a layer opened over it (#544)', () => {
  function NestedLayer() {
    return createPortal(
      <div role="dialog" aria-label="Details">
        <input aria-label="Note" />
      </div>,
      document.body
    )
  }

  it('leaves arrows, Home, End and Escape typed in that layer to the layer', () => {
    const onIndexChange = vi.fn()
    const onOpenChange = vi.fn()
    render(
      <>
        <MediaLightbox
          index={0}
          items={[one, two]}
          onIndexChange={onIndexChange}
          onOpenChange={onOpenChange}
          open
        />
        <NestedLayer />
      </>
    )
    const note = screen.getByRole('textbox', { name: 'Note' })
    note.focus()

    for (const key of ['ArrowRight', 'ArrowLeft', 'End', 'Home', 'Escape', 'Tab']) {
      const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key })
      note.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(false)
    }
    expect(onIndexChange).not.toHaveBeenCalled()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('still pages and closes on keys typed inside the lightbox', () => {
    const onIndexChange = vi.fn()
    const onOpenChange = vi.fn()
    render(
      <MediaLightbox
        index={0}
        items={[one, two]}
        onIndexChange={onIndexChange}
        onOpenChange={onOpenChange}
        open
      />
    )
    const dialog = screen.getByRole('dialog')
    fireEvent.keyDown(dialog, { key: 'ArrowRight' })
    expect(onIndexChange).toHaveBeenCalledWith(1)
    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('treats a key with focus on the page body as the lightbox’s own', () => {
    const onIndexChange = vi.fn()
    render(
      <MediaLightbox
        index={0}
        items={[one, two]}
        onIndexChange={onIndexChange}
        onOpenChange={vi.fn()}
        open
      />
    )
    fireEvent.keyDown(document.body, { key: 'ArrowRight' })
    expect(onIndexChange).toHaveBeenCalledWith(1)
  })
})

describe('MediaLightbox chevrons (#544)', () => {
  it('draws previous and next on every width, not from `md` up only', () => {
    render(
      <MediaLightbox
        index={0}
        items={[one, two]}
        onIndexChange={vi.fn()}
        onOpenChange={vi.fn()}
        open
      />
    )
    for (const slot of ['previous', 'next']) {
      const anchor = document.querySelector(`[data-slot="media-lightbox-${slot}-anchor"]`)
      expect(anchor).not.toBeNull()
      expect(anchor?.className).not.toMatch(/(^|\s)hidden(\s|$)/)
    }
  })

  it('draws none for a single item', () => {
    render(
      <MediaLightbox index={0} items={[one]} onIndexChange={vi.fn()} onOpenChange={vi.fn()} open />
    )
    expect(document.querySelector('[data-slot="media-lightbox-previous"]')).toBeNull()
    expect(document.querySelector('[data-slot="media-lightbox-next"]')).toBeNull()
  })
})

describe('MediaLightbox counter contrast (#544)', () => {
  it('sits on the on-media backplate, not bare text over the picture', () => {
    render(
      <MediaLightbox
        index={0}
        items={[one, two]}
        onIndexChange={vi.fn()}
        onOpenChange={vi.fn()}
        open
      />
    )
    const counter = document.querySelector('[data-slot="media-lightbox-counter"]')
    expect(counter?.className).toContain('a63-media-lightbox-on-media')
    expect(counter?.className).not.toContain('opacity-70')
  })
})

describe('MediaLightbox render box and swipe (#544)', () => {
  it('keeps every touch axis for the track when the content does not scroll', () => {
    render(
      <MediaLightbox
        index={0}
        items={[page, one]}
        onIndexChange={vi.fn()}
        onOpenChange={vi.fn()}
        open
      />
    )
    const box = document.querySelector('[data-slot="media-lightbox-custom"]')
    expect(box).toHaveAttribute('data-scrolls', 'none')
    expect(box?.className).toContain('touch-none')
  })

  it('gives the browser only the axis the content scrolls on', () => {
    const scrollHeight = vi
      .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.dataset.slot === 'media-lightbox-custom' ? 2000 : 0
      })
    const clientHeight = vi
      .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.dataset.slot === 'media-lightbox-custom' ? 600 : 0
      })
    try {
      render(
        <MediaLightbox
          index={0}
          items={[page, one]}
          onIndexChange={vi.fn()}
          onOpenChange={vi.fn()}
          open
        />
      )
      const box = document.querySelector('[data-slot="media-lightbox-custom"]')
      expect(box).toHaveAttribute('data-scrolls', 'y')
      expect(box?.className).toContain('touch-pan-y')
      expect(box?.className).not.toContain('touch-pan-x')
    } finally {
      scrollHeight.mockRestore()
      clientHeight.mockRestore()
    }
  })
})

describe('MediaLightbox video (#514)', () => {
  it('caps the video at the slide height less the chrome insets', () => {
    render(
      <MediaLightbox
        index={0}
        items={[video]}
        onIndexChange={vi.fn()}
        onOpenChange={vi.fn()}
        open
      />
    )
    const element = document.querySelector('[data-slot="media-lightbox-video"]')
    expect(element?.className).toContain(
      'max-h-[var(--a63-media-lightbox-video-h,calc(100cqh-var(--a63-media-lightbox-inset-top,0px)-var(--a63-media-lightbox-inset-bottom,0px)))]'
    )
  })

  it('shows no zoom pair over a video unless the item opts in', () => {
    const { unmount } = render(
      <MediaLightbox
        index={0}
        items={[video]}
        onIndexChange={vi.fn()}
        onOpenChange={vi.fn()}
        open
      />
    )
    expect(screen.queryByRole('button', { name: /zoom in/i })).toBeNull()
    unmount()

    render(
      <MediaLightbox
        index={0}
        items={[{ ...video, zoomable: true }]}
        onIndexChange={vi.fn()}
        onOpenChange={vi.fn()}
        open
      />
    )
    expect(screen.getByRole('button', { name: /zoom in/i })).toBeEnabled()
  })
})

describe('MediaLightbox image error state (#406)', () => {
  function photo(): HTMLImageElement {
    const img = document.querySelector<HTMLImageElement>('[data-slot="media-lightbox-image"]')
    if (!img) throw new Error('Expected the photo.')
    return img
  }

  it('replaces a failed photo with a message and a Retry that asks again', () => {
    render(
      <MediaLightbox
        index={0}
        items={[one, two]}
        labels={{ imageError: '没加载出来', retry: '重试' }}
        onIndexChange={vi.fn()}
        onOpenChange={vi.fn()}
        open
      />
    )
    const first = photo()
    fireEvent.error(first)

    expect(screen.getByRole('alert')).toHaveTextContent('没加载出来')
    // Nothing on screen to zoom.
    expect(screen.queryByRole('button', { name: /zoom in/i })).toBeNull()
    expect(document.querySelector('[data-slot="media-lightbox-image"]')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: '重试' }))
    expect(screen.queryByRole('alert')).toBeNull()
    // A new element, so the browser requests `src` again.
    expect(photo()).not.toBe(first)
    expect(photo()).toHaveAttribute('src', '/one.webp')
  })

  it('keeps the chrome up while the photo on screen has failed', () => {
    vi.useFakeTimers()
    render(
      <MediaLightbox
        index={0}
        items={[one, two]}
        onIndexChange={vi.fn()}
        onOpenChange={vi.fn()}
        open
      />
    )
    fireEvent.error(photo())
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(dockWrapper().className).toContain('pointer-events-auto')
  })

  it('keeps a thumbnail that did load, with a small notice over it', () => {
    render(<SlideMedia active filled item={one} src="/one.webp" thumbSrc="/one-thumb.webp" />)
    fireEvent.error(photo())

    expect(document.querySelector('[data-slot="media-lightbox-placeholder"]')).toHaveAttribute(
      'src',
      '/one-thumb.webp'
    )
    expect(screen.getByRole('alert')).toHaveTextContent('This image could not be loaded.')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
