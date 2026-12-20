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
    // The page-layout recipe pads each by its data-padding (its cells check the rules).
    expect(all).toHaveAttribute('data-padding', 'all')
    expect(inline).toHaveAttribute('data-padding', 'x')
    expect(none).toHaveAttribute('data-padding', 'none')
  })
})
