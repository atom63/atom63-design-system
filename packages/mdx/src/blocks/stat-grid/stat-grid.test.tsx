import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatGrid } from './stat-grid'

describe('StatGrid', () => {
  it('renders children inside a responsive grid container', () => {
    const { container } = render(
      <StatGrid>
        <div>first</div>
        <div>second</div>
      </StatGrid>
    )
    const block = container.querySelector('.mdx-block')
    expect(block).toHaveClass('not-mdx', '@container')
    // Columns follow the block's own width (a container query), not the viewport.
    expect(block?.firstElementChild).toHaveClass(
      'grid',
      'grid-cols-1',
      '@md:grid-cols-2',
      '@2xl:grid-cols-3'
    )
    expect(screen.getByText('first')).toBeInTheDocument()
    expect(screen.getByText('second')).toBeInTheDocument()
  })

  it('merges a custom className', () => {
    const { container } = render(<StatGrid className="custom-x">{null}</StatGrid>)
    expect(container.querySelector('.mdx-block')).toHaveClass('custom-x')
  })
})
