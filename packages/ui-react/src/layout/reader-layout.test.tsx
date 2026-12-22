import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ReaderLayout } from './reader-layout'

describe('ReaderLayout', () => {
  it('reserves an empty aside column hidden from assistive technology', () => {
    const { container, rerender } = render(<ReaderLayout reserveAside>Body</ReaderLayout>)
    const aside = container.querySelector('[data-slot="reader-layout-aside"]')
    expect(aside).toHaveClass('a63-ReaderLayout-aside')
    expect(aside).toHaveAttribute('aria-hidden', 'true')
    rerender(<ReaderLayout aside="Notes">Body</ReaderLayout>)
    expect(container.querySelector('[data-slot="reader-layout-aside"]')).not.toHaveAttribute(
      'aria-hidden'
    )
    expect(container.querySelector('[data-slot="reader-layout-content"]')).toHaveClass(
      'a63-ReaderLayout-content'
    )
  })
})
