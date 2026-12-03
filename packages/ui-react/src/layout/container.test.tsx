import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Container } from './container'

describe('Container', () => {
  it('pads inline by the page gutter, so it follows the phone form factor', () => {
    const { container } = render(
      <>
        <Container>All</Container>
        <Container padding="x">Inline</Container>
        <Container padding="none">None</Container>
      </>
    )
    const [all, inline, none] = container.querySelectorAll('[data-slot="container"]')
    expect(all?.className).toContain('px-(--a63-page-gutter)')
    expect(all?.className).toContain('py-6')
    expect(inline?.className).toContain('px-(--a63-page-gutter)')
    expect(none?.className).toContain('p-0')
    expect(none?.className).not.toContain('--a63-page-gutter')
  })
})
