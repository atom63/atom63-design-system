import { render, screen } from '@testing-library/react'
import type * as React from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Skeleton } from '../skeleton'
import { Spinner } from '../spinner'
import { LoadingRegion } from './loading-region'

/* jsdom runs no CSS animation, so here a load that ends shows its content at once. The delay
   and the hold are tested in loading-region.browser.test.tsx. */

function Region({ loading, ...props }: Partial<React.ComponentProps<typeof LoadingRegion>>) {
  return (
    <LoadingRegion
      data-testid="region"
      fallback={<Spinner />}
      loading={loading ?? false}
      {...props}
    >
      <p>Content</p>
    </LoadingRegion>
  )
}

describe('LoadingRegion', () => {
  it('is busy, with its placeholder in the accessibility tree, as soon as it loads', () => {
    render(<Region loading />)
    const region = screen.getByTestId('region')
    expect(region).toHaveAttribute('aria-busy', 'true')
    expect(region).toHaveAttribute('data-slot', 'loading-region')
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument()
    expect(screen.queryByText('Content')).not.toBeInTheDocument()
  })

  it('shows its content, and is not busy, when nothing loads', () => {
    render(<Region />)
    expect(screen.getByTestId('region')).not.toHaveAttribute('aria-busy')
    expect(screen.getByText('Content')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('swaps in the content when the load ends, and the placeholder when it starts again', () => {
    const { rerender } = render(<Region loading />)
    rerender(<Region />)
    expect(screen.getByText('Content')).toBeInTheDocument()
    rerender(<Region loading />)
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.getByTestId('region')).toHaveAttribute('aria-busy', 'true')
  })

  it('keeps its element, ref and props through render', () => {
    const ref = { current: null as HTMLDivElement | null }
    render(
      <Region className="grid" fallback={<Skeleton />} loading ref={ref} render={<section />} />
    )
    const region = screen.getByTestId('region')
    expect(region.tagName).toBe('SECTION')
    expect(region).toHaveClass('a63-LoadingRegion', 'grid')
    expect(ref.current).toBe(region)
  })

  it('renders the busy placeholder on the server', () => {
    const html = renderToString(<Region loading />)
    expect(html).toContain('aria-busy="true"')
    expect(html).toContain('data-slot="spinner"')
    expect(html).not.toContain('Content')
  })
})
