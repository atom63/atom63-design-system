import { getCrossRendererContract } from '@atom63/ui-foundation'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Skeleton } from './skeleton'

describe('Skeleton', () => {
  it('renders a div with the skeleton slot + class + passed className', () => {
    const { container } = render(<Skeleton className="h-4 w-20" />)
    const el = container.querySelector('.a63-Skeleton')
    expect(el).not.toBeNull()
    expect(el?.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'skeleton')
    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).toHaveClass('h-4', 'w-20')
  })

  it('draws a block by default and takes the text and circle shapes', () => {
    const { container } = render(
      <>
        <Skeleton />
        <Skeleton shape="text" />
        <Skeleton shape="circle" />
      </>
    )
    const shapes = [...container.querySelectorAll('[data-slot="skeleton"]')].map(el =>
      el.getAttribute('data-shape')
    )
    expect(shapes).toEqual(['block', 'text', 'circle'])
  })

  it('draws a line as a span, so a paragraph can hold it', () => {
    const { container } = render(
      <p>
        <Skeleton shape="line" />
      </p>
    )
    expect(container.querySelector('p > span[data-shape="line"]')).not.toBeNull()
  })

  it('is neutral and animated by default, and takes the ink tone and a still form', () => {
    const { container } = render(
      <>
        <Skeleton />
        <Skeleton animated={false} tone="ink" />
      </>
    )
    const [first, second] = container.querySelectorAll('[data-slot="skeleton"]')
    expect(first).toHaveAttribute('data-tone', 'neutral')
    expect(first).not.toHaveAttribute('data-animated')
    expect(second).toHaveAttribute('data-tone', 'ink')
    expect(second).toHaveAttribute('data-animated', 'false')
  })

  it('uses the shared shimmer recipe and reduced-motion fallback', () => {
    const contract = getCrossRendererContract('skeleton')

    expect(contract.motion).toEqual({
      kind: 'shimmer',
      durationToken: 'motion-skeleton-shimmer',
      easing: 'linear',
      direction: 'leading-to-trailing',
      reducedMotion: 'static',
    })
  })
})
