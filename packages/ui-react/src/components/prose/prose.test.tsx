import { proseContract } from '@atom63/ui-foundation'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Prose } from './prose'

describe('Prose', () => {
  it('renders its slot with the default size', () => {
    const { container } = render(
      <Prose>
        <p>Content</p>
      </Prose>
    )
    const element = container.querySelector('[data-slot="prose"]')
    expect(element?.tagName).toBe('DIV')
    expect(element).toHaveClass('a63-Prose')
    expect(element).toHaveAttribute('data-size', proseContract.defaultSize)
    expect(element).toHaveTextContent('Content')
  })

  it.each(proseContract.sizes)('applies size %s', size => {
    const { container } = render(<Prose size={size}>Content</Prose>)
    expect(container.querySelector('[data-slot="prose"]')).toHaveAttribute('data-size', size)
  })

  it('renders another element and keeps its own props', () => {
    const { container } = render(
      <Prose className="reader" lang="en" render={<article />}>
        <h1>Title</h1>
      </Prose>
    )
    const element = container.querySelector('[data-slot="prose"]')
    expect(element?.tagName).toBe('ARTICLE')
    expect(element).toHaveClass('a63-Prose', 'reader')
    expect(element).toHaveAttribute('lang', 'en')
  })
})
