import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Section } from './section'

describe('Section', () => {
  it('marks its spacing, top and gap for the recipe', () => {
    const { container } = render(
      <>
        <Section>Default</Section>
        <Section gap={false} removeTopSpacing={false} spacing="generous">
          Generous
        </Section>
      </>
    )
    const [plain, generous] = container.querySelectorAll('[data-slot="section"]')
    expect(plain).toHaveClass('a63-Section', 'flex', 'flex-col')
    expect(plain).toHaveAttribute('data-spacing', 'default')
    expect(plain).toHaveAttribute('data-top', 'flush')
    expect(plain).toHaveAttribute('data-gap', 'on')
    expect(generous).not.toHaveClass('flex')
    expect(generous).toHaveAttribute('data-spacing', 'generous')
    expect(generous).toHaveAttribute('data-top', 'spaced')
    expect(generous).toHaveAttribute('data-gap', 'off')
  })
})
