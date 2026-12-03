import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { mdxComponents } from './mdx-components'

describe('MDX code block spacing', () => {
  it('lets CodeBlock own highlighted pre padding', () => {
    const Pre = mdxComponents.pre
    const { container } = render(
      <Pre data-theme="github-dark">
        <code className="language-ts">const answer = 63</code>
      </Pre>
    )

    const pre = container.querySelector('.mdx-code-block pre')
    expect(pre).toHaveClass('code-block-pre', '!p-0')
    expect(pre).not.toHaveClass('mdx-pre', 'p-4')
  })

  it('moves a fence title from the figure caption into the code block header', () => {
    const Figure = mdxComponents.figure
    const Pre = mdxComponents.pre
    const { container } = render(
      <Figure data-rehype-pretty-code-figure="">
        <figcaption data-rehype-pretty-code-title="" data-language="md">
          AGENTS.md
        </figcaption>
        <Pre data-language="md" data-theme="github-dark">
          <code className="language-md">- Diagnose before fixing.</code>
        </Pre>
      </Figure>
    )

    expect(container.querySelector('figcaption')).toBeNull()
    expect(container.querySelector('.mdx-code-block-title')).toHaveTextContent('AGENTS.md')
    expect(container.querySelector('.mdx-code-block-lang')).toBeNull()
    expect(container.querySelector('pre')).not.toHaveAttribute('data-code-title')
  })

  it('keeps the language in the header when a fence has no title', () => {
    const Pre = mdxComponents.pre
    const { container } = render(
      <Pre data-theme="github-dark">
        <code className="language-ts">const answer = 63</code>
      </Pre>
    )

    expect(container.querySelector('.mdx-code-block-lang')).not.toBeNull()
    expect(container.querySelector('.mdx-code-block-title')).toBeNull()
  })

  it('renders any other figure as written', () => {
    const Figure = mdxComponents.figure
    const { container } = render(
      <Figure className="diagram">
        <figcaption>A caption</figcaption>
      </Figure>
    )

    expect(container.querySelector('figure.diagram figcaption')).toHaveTextContent('A caption')
  })
})
