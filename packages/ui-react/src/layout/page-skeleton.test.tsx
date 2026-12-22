import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PageSkeleton } from './page-skeleton'

describe('PageSkeleton', () => {
  it('announces loading politely with an accessible name', () => {
    render(<PageSkeleton />)

    const status = screen.getByRole('status', { name: 'Loading content' })
    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).toHaveAttribute('aria-busy', 'true')
  })

  it('drops the header and the filters on request', () => {
    const { container, rerender } = render(<PageSkeleton />)
    expect(container.querySelector('.a63-PageSkeleton-header')).not.toBeNull()
    expect(container.querySelector('.a63-PageSkeleton-filters')).not.toBeNull()

    rerender(<PageSkeleton showFilters={false} showHeader={false} />)
    expect(container.querySelector('.a63-PageSkeleton-header')).toBeNull()
    expect(container.querySelector('.a63-PageSkeleton-filters')).toBeNull()
  })

  it('draws the asked number of items in the shape of its variant', () => {
    const { container, rerender } = render(<PageSkeleton count={3} />)
    expect(container.querySelectorAll('.a63-PageSkeleton-row')).toHaveLength(3)

    rerender(<PageSkeleton count={4} variant="card" />)
    expect(container.querySelectorAll('.a63-PageSkeleton-cover')).toHaveLength(4)

    rerender(<PageSkeleton count={2} variant="grid" />)
    expect(container.querySelectorAll('.a63-PageSkeleton-tile')).toHaveLength(2)
  })

  it('lays the grid out by its container, from one column', () => {
    const { container } = render(<PageSkeleton variant="grid" />)
    const items = container.querySelector('.a63-PageSkeleton-items')
    expect(items).toHaveClass('grid-cols-1', '@xl:grid-cols-2', '@4xl:grid-cols-3')
    expect(items?.className).not.toMatch(/(^|\s)(sm|md|lg):/)
  })
})
