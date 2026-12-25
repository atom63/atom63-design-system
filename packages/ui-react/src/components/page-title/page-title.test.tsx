import { act, render, screen } from '@testing-library/react'
import type * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { PageTitle, PageTitleBack } from './page-title'

type ObserverCallback = (entries: Partial<IntersectionObserverEntry>[]) => void

let observerCallback: ObserverCallback | undefined

class FakeObserver {
  constructor(callback: ObserverCallback) {
    observerCallback = callback
  }
  observe() {}
  disconnect() {}
}

afterEach(() => {
  observerCallback = undefined
  vi.unstubAllGlobals()
})

function RouterLink({ children, ...props }: React.ComponentProps<'a'>) {
  return (
    <a data-router="" {...props}>
      {children}
    </a>
  )
}

describe('PageTitle', () => {
  it('renders the large title as the page heading, with the bar title hidden from assistive tech', () => {
    const { container } = render(<PageTitle meta="30 albums" title="Albums" />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Albums' })).toHaveAttribute(
      'data-slot',
      'page-title-heading'
    )
    expect(container.querySelector('[data-slot="page-title-bar-title"]')).toHaveAttribute(
      'aria-hidden',
      'true'
    )
    expect(screen.getByText('30 albums')).toHaveAttribute('data-slot', 'page-title-meta')
    expect(container.querySelector('[data-slot="page-title"]')).toHaveAttribute(
      'data-display',
      'large'
    )
  })

  it('puts the heading in the bar with display="inline" and drops the meta line', () => {
    const { container } = render(<PageTitle display="inline" meta="30 albums" title="Albums" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Albums' })).toHaveAttribute(
      'data-slot',
      'page-title-bar-title'
    )
    expect(container.querySelector('[data-slot="page-title-large"]')).toBeNull()
    expect(screen.queryByText('30 albums')).toBeNull()
  })

  it('collapses once the large title scrolls under the bar', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver)
    const { container } = render(<PageTitle title="Albums" />)
    const root = container.querySelector('[data-slot="page-title"]')
    expect(root).not.toHaveAttribute('data-collapsed')
    act(() =>
      observerCallback?.([{ boundingClientRect: { top: -40 } as DOMRect, isIntersecting: false }])
    )
    expect(root).toHaveAttribute('data-collapsed')
    act(() =>
      observerCallback?.([{ boundingClientRect: { top: 80 } as DOMRect, isIntersecting: true }])
    )
    expect(root).not.toHaveAttribute('data-collapsed')
  })

  it('takes the latest of several reports in one batch', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver)
    const { container } = render(<PageTitle title="Albums" />)
    act(() =>
      observerCallback?.([
        { boundingClientRect: { top: 80 } as DOMRect, isIntersecting: true },
        { boundingClientRect: { top: -140 } as DOMRect, isIntersecting: false },
      ])
    )
    expect(container.querySelector('[data-slot="page-title"]')).toHaveAttribute('data-collapsed')
  })

  it('publishes its bar size around itself, and takes it back when it leaves', () => {
    const { container, rerender } = render(<PageTitle title="Albums" />)
    // The title's own root and any other `display: contents` wrapper hold nothing to stick in.
    expect(container.style.getPropertyValue('--a63-page-title-bar-size')).toMatch(/px\)$/)
    rerender(<p>Gone</p>)
    expect(container.style.getPropertyValue('--a63-page-title-bar-size')).toBe('')
  })

  it('renders the back link and the actions in the bar', () => {
    render(
      <PageTitle
        back={<PageTitleBack href="/library">Library</PageTitleBack>}
        title="Albums"
        trailing={<button type="button">Add</button>}
      />
    )
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute('href', '/library')
    expect(screen.getByRole('button', { name: 'Add' }).closest('[data-slot]')).toHaveAttribute(
      'data-slot',
      'page-title-trailing'
    )
  })

  it('lets the back link render as another element and replace its icon', () => {
    render(
      <PageTitleBack icon={<span data-testid="icon" />} render={<RouterLink href="/x" />}>
        Home
      </PageTitleBack>
    )
    const link = screen.getByRole('link', { name: 'Home' })
    expect(link).toHaveAttribute('data-router', '')
    expect(screen.getByTestId('icon')).toBeInTheDocument()
  })
})
