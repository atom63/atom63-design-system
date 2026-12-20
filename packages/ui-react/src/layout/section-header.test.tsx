import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SectionHeader } from './section-header'

describe('SectionHeader', () => {
  it('renders the title at the variant heading level unless another is asked', () => {
    const { container } = render(
      <>
        <SectionHeader title="Primary" />
        <SectionHeader title="Muted" variant="muted" />
        <SectionHeader level={2} title="Display" variant="display" />
        <SectionHeader title="Label" variant="label" />
      </>
    )
    const titles = [...container.querySelectorAll('[data-slot="section-header-title"]')]
    expect(titles.map(t => t.tagName)).toEqual(['H1', 'H3', 'H2', 'P'])
  })

  it('marks its variant and alignment, mapping left and right to start and end', () => {
    const { container } = render(
      <>
        <SectionHeader description="Below" title="Default" />
        <SectionHeader align="right" title="Right" variant="secondary" />
        <SectionHeader align="left" title="Left" />
      </>
    )
    const [plain, right, left] = container.querySelectorAll('[data-slot="section-header"]')
    expect(plain).toHaveClass('a63-SectionHeader')
    expect(plain).toHaveAttribute('data-variant', 'primary')
    expect(plain).toHaveAttribute('data-align', 'start')
    expect(plain?.querySelector('[data-slot="section-header-description"]')).toHaveClass(
      'a63-SectionHeader-description'
    )
    expect(right).toHaveAttribute('data-variant', 'secondary')
    expect(right).toHaveAttribute('data-align', 'end')
    expect(left).toHaveAttribute('data-align', 'start')
  })
})
