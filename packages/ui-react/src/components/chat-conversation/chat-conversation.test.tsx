import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ChatConversation } from './chat-conversation'

/* jsdom lays nothing out: give the viewport a fixed geometry and drive ResizeObserver by hand. */
let resize: (() => void) | undefined

class FakeResizeObserver {
  constructor(callback: () => void) {
    resize = callback
  }
  observe(): void {}
  disconnect(): void {}
  unobserve(): void {}
}

function geometry(element: HTMLElement, { client, scroll }: { client: number; scroll: number }) {
  Object.defineProperty(element, 'clientHeight', { configurable: true, value: client })
  Object.defineProperty(element, 'scrollHeight', { configurable: true, value: scroll })
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', FakeResizeObserver)
  Element.prototype.scrollTo = function scrollTo(
    this: Element,
    options?: ScrollToOptions | number
  ) {
    if (typeof options === 'object' && options.top !== undefined) this.scrollTop = options.top
  } as Element['scrollTo']
})

afterEach(() => {
  vi.unstubAllGlobals()
  resize = undefined
})

function viewportOf(container: HTMLElement): HTMLElement {
  const viewport = container.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]')
  if (!viewport) throw new Error('no viewport')
  return viewport
}

describe('ChatConversation', () => {
  it('stays at the newest turn when the viewport gets shorter, as under a keyboard', () => {
    const { container } = render(<ChatConversation>Turns</ChatConversation>)
    const viewport = viewportOf(container)
    geometry(viewport, { client: 700, scroll: 1000 })
    act(() => resize?.())
    viewport.scrollTop = 300
    geometry(viewport, { client: 400, scroll: 1000 })
    act(() => resize?.())
    expect(viewport.scrollTop).toBe(1000)
  })

  it('follows new content at the bottom and hides the jump button', () => {
    const { container } = render(<ChatConversation>Turns</ChatConversation>)
    const root = container.querySelector('[data-slot="chat-conversation"]')
    const viewport = viewportOf(container)
    expect(root).toHaveAttribute('data-state', 'following')
    expect(screen.getByText('Turns')).toBeInTheDocument()

    geometry(viewport, { client: 400, scroll: 1000 })
    act(() => resize?.())
    expect(viewport.scrollTop).toBe(1000)
    expect(container.querySelector('[data-trigger-slot="chat-conversation-jump"]')).toHaveAttribute(
      'aria-hidden',
      'true'
    )
  })

  it('stops following when the reader scrolls up and jumps back on request', () => {
    const { container } = render(<ChatConversation>Turns</ChatConversation>)
    const root = container.querySelector('[data-slot="chat-conversation"]')
    const viewport = viewportOf(container)
    geometry(viewport, { client: 400, scroll: 1000 })

    viewport.scrollTop = 100
    fireEvent.scroll(viewport)
    expect(root).toHaveAttribute('data-state', 'scrolled-up')

    // Content that grows while the reader is up does not move them.
    geometry(viewport, { client: 400, scroll: 1200 })
    act(() => resize?.())
    expect(viewport.scrollTop).toBe(100)

    fireEvent.click(screen.getByRole('button', { name: 'Jump to latest' }))
    expect(viewport.scrollTop).toBe(1200)
    expect(root).toHaveAttribute('data-state', 'following')
  })

  it('passes the scrolling element to viewportRef', () => {
    const ref = { current: null as HTMLDivElement | null }
    const { container } = render(<ChatConversation viewportRef={ref}>Turns</ChatConversation>)
    expect(ref.current).toBe(viewportOf(container))
  })
})
