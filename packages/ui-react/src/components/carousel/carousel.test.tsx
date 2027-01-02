import { act, fireEvent, render, waitFor } from '@testing-library/react'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const embla = vi.hoisted(() => {
  const state = { canScrollPrev: false, canScrollNext: false, selected: 0 }
  const listeners = new Map<string, Set<(api: unknown) => void>>()
  const api = {
    canScrollPrev: vi.fn(() => state.canScrollPrev),
    canScrollNext: vi.fn(() => state.canScrollNext),
    scrollPrev: vi.fn(),
    scrollNext: vi.fn(),
    scrollSnapList: vi.fn(() => [0, 0.5, 1]),
    selectedScrollSnap: vi.fn(() => state.selected),
    scrollTo: vi.fn(),
    on: vi.fn((event: string, callback: (api: unknown) => void) => {
      const callbacks = listeners.get(event) ?? new Set()
      callbacks.add(callback)
      listeners.set(event, callbacks)
      return api
    }),
    off: vi.fn((event: string, callback: (api: unknown) => void) => {
      listeners.get(event)?.delete(callback)
      return api
    }),
  }
  const carouselRef = vi.fn()
  const useEmblaCarousel = vi.fn(() => [carouselRef, api])

  return {
    api,
    carouselRef,
    state,
    useEmblaCarousel,
    emit(event: string) {
      for (const callback of listeners.get(event) ?? []) callback(api)
    },
    reset() {
      state.canScrollPrev = false
      state.canScrollNext = false
      state.selected = 0
      listeners.clear()
      for (const value of Object.values(api)) {
        if (typeof value === 'function' && 'mockClear' in value) value.mockClear()
      }
      carouselRef.mockClear()
      useEmblaCarousel.mockClear()
    },
  }
})

vi.mock('embla-carousel-react', () => ({ default: embla.useEmblaCarousel }))

import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from './carousel'

// embla-carousel reads window.matchMedia on mount for its breakpoint options,
// which jsdom doesn't implement — stub a static (no-op listener) media query.
beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
})

beforeEach(() => {
  embla.reset()
})

function Fixture() {
  return (
    <Carousel>
      <CarouselContent>
        <CarouselItem>Slide 1</CarouselItem>
        <CarouselItem>Slide 2</CarouselItem>
        <CarouselItem>Slide 3</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}

describe('Carousel', () => {
  it('renders the region + all items', () => {
    const { container, getByText } = render(<Fixture />)
    const root = container.querySelector('.a63-Carousel')
    expect(root).not.toBeNull()
    expect(root).toHaveAttribute('data-slot', 'carousel')
    expect(root).toHaveAttribute('data-orientation', 'horizontal')
    expect(getByText('Slide 1')).toBeInTheDocument()
    expect(getByText('Slide 2')).toBeInTheDocument()
    expect(getByText('Slide 3')).toBeInTheDocument()
    expect(container.querySelectorAll('[data-slot="carousel-item"]')).toHaveLength(3)
  })

  it('renders labelled button controls and reflects Embla disabled state', () => {
    const { getByRole } = render(<Fixture />)
    const previous = getByRole('button', { name: 'Previous slide' })
    const next = getByRole('button', { name: 'Next slide' })

    expect(previous).toBeDisabled()
    expect(next).toBeDisabled()

    act(() => {
      embla.state.canScrollNext = true
      embla.emit('select')
    })

    expect(previous).toBeDisabled()
    expect(next).toBeEnabled()
    fireEvent.click(next)
    expect(embla.api.scrollNext).toHaveBeenCalledOnce()
  })

  it('reflects the vertical orientation', () => {
    const { container } = render(
      <Carousel orientation="vertical">
        <CarouselContent>
          <CarouselItem>A</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    expect(container.querySelector('.a63-Carousel')).toHaveAttribute('data-orientation', 'vertical')
    expect(container.querySelector('.a63-Carousel-track')).toHaveAttribute(
      'data-orientation',
      'vertical'
    )
    expect(embla.useEmblaCarousel).toHaveBeenCalledWith({ axis: 'y', direction: 'ltr' }, undefined)
  })

  it('exposes the Embla API and handles ArrowLeft/ArrowRight keyboard navigation', async () => {
    const setApi = vi.fn()
    const { container } = render(
      <Carousel setApi={setApi}>
        <CarouselContent>
          <CarouselItem>Slide 1</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    const root = container.querySelector('.a63-Carousel') as HTMLElement

    await waitFor(() => expect(setApi).toHaveBeenCalledWith(embla.api))

    expect(fireEvent.keyDown(root, { key: 'ArrowLeft' })).toBe(false)
    expect(fireEvent.keyDown(root, { key: 'ArrowRight' })).toBe(false)
    expect(embla.api.scrollPrev).toHaveBeenCalledOnce()
    expect(embla.api.scrollNext).toHaveBeenCalledOnce()
  })

  it('leaves an arrow key that the caller or a control inside already answered', () => {
    const { container } = render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>
            <div data-testid="own" onKeyDown={event => event.preventDefault()} tabIndex={-1} />
          </CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    fireEvent.keyDown(container.querySelector('[data-testid="own"]') as HTMLElement, {
      key: 'ArrowRight',
    })
    expect(embla.api.scrollNext).not.toHaveBeenCalled()
  })

  it('does not render the cursor overlay by default', () => {
    const { container } = render(<Fixture />)
    const root = container.querySelector('.a63-Carousel')
    expect(root).not.toHaveClass('a63-Carousel--cursor-indicator')
    expect(container.querySelector('[data-slot="carousel-cursor"]')).toBeNull()
  })

  it('shows a pointer-following cursor overlay when cursorIndicator is set', () => {
    const { container } = render(
      <Carousel cursorIndicator>
        <CarouselContent>
          <CarouselItem>Slide 1</CarouselItem>
          <CarouselItem>Slide 2</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    const root = container.querySelector('.a63-Carousel') as HTMLElement
    expect(root).toHaveClass('a63-Carousel--cursor-indicator')
    // No overlay until the pointer enters.
    expect(container.querySelector('[data-slot="carousel-cursor"]')).toBeNull()

    fireEvent.pointerMove(root, { clientX: 200, clientY: 50 })
    const cursor = container.querySelector('[data-slot="carousel-cursor"]')
    expect(cursor).not.toBeNull()
    // Right half of the viewport → next affordance.
    expect(cursor).toHaveAttribute('data-side', 'next')
  })

  it('navigates on cursor click but suppresses the click synthesized after a drag', () => {
    embla.state.canScrollNext = true
    const { container } = render(
      <Carousel cursorIndicator opts={{ loop: true }}>
        <CarouselContent>
          <CarouselItem>Slide 1</CarouselItem>
          <CarouselItem>Slide 2</CarouselItem>
          <CarouselItem>Slide 3</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    const root = container.querySelector('.a63-Carousel') as HTMLElement
    // Establish "next" side before click (right half).
    Object.defineProperty(root, 'getBoundingClientRect', {
      value: () => ({
        left: 0,
        top: 0,
        width: 400,
        height: 100,
        right: 400,
        bottom: 100,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }),
    })
    fireEvent.pointerMove(root, { clientX: 300, clientY: 50 })
    expect(container.querySelector('[data-slot="carousel-cursor"]')).toHaveAttribute(
      'data-side',
      'next'
    )

    // A move beyond the six-pixel threshold marks this interaction as an Embla drag.
    fireEvent.pointerDown(root, { clientX: 300, clientY: 50 })
    fireEvent.pointerMove(root, { clientX: 310, clientY: 50 })
    fireEvent.click(root, { clientX: 300, clientY: 50 })
    expect(embla.api.scrollNext).not.toHaveBeenCalled()

    fireEvent.pointerDown(root, { clientX: 300, clientY: 50 })
    fireEvent.click(root, { clientX: 300, clientY: 50 })
    expect(embla.api.scrollNext).toHaveBeenCalledOnce()
  })

  describe('right-to-left', () => {
    function RtlFixture(props: React.ComponentProps<typeof Carousel>) {
      return (
        <div dir="rtl" style={{ direction: 'rtl' }}>
          <Carousel {...props}>
            <CarouselContent>
              <CarouselItem>Slide 1</CarouselItem>
              <CarouselItem>Slide 2</CarouselItem>
            </CarouselContent>
          </Carousel>
        </div>
      )
    }

    it('tells Embla the content runs right to left', async () => {
      render(<RtlFixture />)
      await waitFor(() =>
        expect(embla.useEmblaCarousel).toHaveBeenLastCalledWith(
          expect.objectContaining({ direction: 'rtl' }),
          undefined
        )
      )
    })

    it('keeps an explicit opts.direction', async () => {
      render(<RtlFixture opts={{ direction: 'ltr' }} />)
      await waitFor(() => expect(embla.useEmblaCarousel).toHaveBeenCalled())
      expect(embla.useEmblaCarousel).toHaveBeenLastCalledWith(
        expect.objectContaining({ direction: 'ltr' }),
        undefined
      )
    })

    it('swaps the arrow keys and the cursor halves', async () => {
      const { container } = render(<RtlFixture cursorIndicator />)
      const root = container.querySelector('.a63-Carousel') as HTMLElement
      await waitFor(() =>
        expect(embla.useEmblaCarousel).toHaveBeenLastCalledWith(
          expect.objectContaining({ direction: 'rtl' }),
          undefined
        )
      )

      fireEvent.keyDown(root, { key: 'ArrowLeft' })
      expect(embla.api.scrollNext).toHaveBeenCalledOnce()
      fireEvent.keyDown(root, { key: 'ArrowRight' })
      expect(embla.api.scrollPrev).toHaveBeenCalledOnce()

      Object.defineProperty(root, 'getBoundingClientRect', {
        value: () => ({ left: 0, top: 0, width: 400, height: 100, right: 400, bottom: 100 }),
      })
      fireEvent.pointerMove(root, { clientX: 300, clientY: 50 })
      expect(container.querySelector('[data-slot="carousel-cursor"]')).toHaveAttribute(
        'data-side',
        'prev'
      )
    })
  })

  it('renders the dots as a named group of slide buttons', () => {
    const { getByRole } = render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>One</CarouselItem>
          <CarouselItem>Two</CarouselItem>
        </CarouselContent>
        <CarouselDots />
      </Carousel>
    )
    const group = getByRole('group', { name: 'Slides' })
    expect(group).toHaveAttribute('data-slot', 'carousel-dots')
    expect(getByRole('button', { name: 'Slide 1 of 3' })).toHaveAttribute('aria-current', 'true')
    fireEvent.click(getByRole('button', { name: 'Slide 3 of 3' }))
    expect(embla.api.scrollTo).toHaveBeenCalledWith(2)
    embla.state.selected = 2
    act(() => embla.emit('select'))
    expect(getByRole('button', { name: 'Slide 3 of 3' })).toHaveAttribute('aria-current', 'true')
    expect(getByRole('button', { name: 'Slide 1 of 3' })).not.toHaveAttribute('aria-current')
  })

  it('draws round neutral dots by default and takes a shape and a tone', () => {
    const { getByRole, rerender } = render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>One</CarouselItem>
        </CarouselContent>
        <CarouselDots />
      </Carousel>
    )
    const group = getByRole('group', { name: 'Slides' })
    expect(group).toHaveAttribute('data-shape', 'dot')
    expect(group).toHaveAttribute('data-tone', 'neutral')
    rerender(
      <Carousel>
        <CarouselContent>
          <CarouselItem>One</CarouselItem>
        </CarouselContent>
        <CarouselDots shape="pill" tone="on-media" />
      </Carousel>
    )
    expect(group).toHaveAttribute('data-shape', 'pill')
    expect(group).toHaveAttribute('data-tone', 'on-media')
  })
})

describe('Carousel nav icons', () => {
  it('lets the caller replace the arrows', () => {
    const { getByTestId } = render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>A</CarouselItem>
        </CarouselContent>
        <CarouselPrevious icon={<span data-testid="prev-icon" />} />
        <CarouselNext icon={<span data-testid="next-icon" />} />
      </Carousel>
    )
    expect(getByTestId('prev-icon')).toBeInTheDocument()
    expect(getByTestId('next-icon')).toBeInTheDocument()
  })
})
