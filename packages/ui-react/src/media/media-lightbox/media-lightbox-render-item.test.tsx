import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MediaLightbox } from './media-lightbox'
import type { MediaLightboxItem } from './types'

const photo: MediaLightboxItem = { alt: 'Photo', id: 'photo', src: '/photo.webp', title: 'Photo' }
const page: MediaLightboxItem = {
  alt: 'Page',
  id: 'page',
  render: <iframe sandbox="allow-scripts" src="/page.html" title="Page" />,
  title: 'Page',
}

function renderLightbox(items: MediaLightboxItem[], index = 0) {
  return render(
    <MediaLightbox
      index={index}
      items={items}
      onIndexChange={vi.fn()}
      onOpenChange={vi.fn()}
      open
    />
  )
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

describe('MediaLightbox render items', () => {
  it('shows the zoom pair for a photo and leaves it out for a render page (#396)', () => {
    const { unmount } = renderLightbox([photo])
    expect(screen.getByRole('button', { name: /zoom in/i })).toBeEnabled()
    unmount()

    renderLightbox([page])
    expect(screen.queryByRole('button', { name: /zoom in/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /zoom out/i })).toBeNull()
    expect(screen.getByRole('button', { name: 'Close media viewer' })).toBeInTheDocument()
  })

  it('lets a render item opt back into zoom', () => {
    renderLightbox([{ ...page, zoomable: true }])
    expect(screen.getByRole('button', { name: /zoom in/i })).toBeEnabled()
  })

  it('keeps the chrome up over a render page, where pointer moves never reach it (#399)', () => {
    vi.useFakeTimers()
    renderLightbox([page, photo])
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(dockWrapper().className).toContain('pointer-events-auto')
  })

  it('still idles the chrome away over a photo', () => {
    vi.useFakeTimers()
    renderLightbox([photo, page])
    act(() => {
      vi.advanceTimersByTime(2500)
    })
    expect(dockWrapper().className).toContain('pointer-events-none')
  })

  it('publishes the chrome insets and pads a render slide clear of them (#398)', () => {
    renderLightbox([page, photo])
    const dialog = screen.getByRole('dialog')
    expect(dialog.style.getPropertyValue('--a63-media-lightbox-inset-top')).not.toBe('')
    expect(dialog.style.getPropertyValue('--a63-media-lightbox-inset-bottom')).not.toBe('')

    const [pageSlide, photoSlide] = document.querySelectorAll<HTMLElement>(
      '[data-slot="media-lightbox-slide"]'
    )
    expect(pageSlide?.className).toContain('pt-[var(--a63-media-lightbox-inset-top)]')
    expect(pageSlide?.className).toContain('pb-[var(--a63-media-lightbox-inset-bottom)]')
    expect(photoSlide?.className).not.toContain('pt-[var(--a63-media-lightbox-inset-top)]')

    // The custom box is not held to the photo's 92vw cap, which clipped
    // content sized to the slide (`100cqw`).
    const custom = document.querySelector('[data-slot="media-lightbox-custom"]')
    expect(custom?.className).toContain('max-w-full')
    expect(custom?.className).not.toContain('92vw')
  })
})
