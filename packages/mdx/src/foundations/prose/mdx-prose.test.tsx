import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ExampleContext } from '../../example-context'
import { mdxComponents } from '../../mdx-components'
import { MDXContentProvider } from '../../mdx-provider'

const {
  h1: H1,
  h2: H2,
  h3: H3,
  h4: H4,
  h5: H5,
  h6: H6,
  p: P,
  ul: Ul,
  ol: Ol,
  li: Li,
  strong: Strong,
  em: Em,
  a: A,
  code: Code,
  kbd: Kbd,
  mark: Mark,
  table: Table,
  td: Td,
  input: Input,
} = mdxComponents

describe('mdx-prose hooks', () => {
  it('puts the body and paragraph hooks on a paragraph', () => {
    const { container } = render(<P>Body text</P>)
    expect(container.querySelector('p')).toHaveClass('mdx-body', 'mdx-p')
  })

  it('puts a hook on each heading level', () => {
    const { container } = render(
      <>
        <H1>One</H1>
        <H2>Two</H2>
        <H3>Three</H3>
        <H4>Four</H4>
        <H5>Five</H5>
        <H6>Six</H6>
      </>
    )
    for (const level of [1, 2, 3, 4, 5, 6]) {
      expect(container.querySelector(`h${level}`)).toHaveClass(`mdx-h${level}`)
    }
  })

  it('puts the list hooks on lists and their items', () => {
    const { container } = render(
      <>
        <Ul>
          <Li>Bullet</Li>
        </Ul>
        <Ol>
          <Li>Number</Li>
        </Ol>
      </>
    )
    expect(container.querySelector('ul')).toHaveClass('mdx-ul')
    expect(container.querySelector('ol')).toHaveClass('mdx-ol')
    for (const item of container.querySelectorAll('li')) {
      expect(item).toHaveClass('mdx-body')
    }
  })

  it('names each task checkbox with the first line of its task', () => {
    const { getAllByRole } = render(
      <Ul className="contains-task-list">
        <Li className="task-list-item">
          <Input type="checkbox" disabled /> Mix <Strong>the chorus</Strong>
          {'\n'}
          <Ul className="contains-task-list">
            <Li className="task-list-item">
              <Input type="checkbox" disabled /> Check the low end
            </Li>
          </Ul>
        </Li>
      </Ul>
    )
    const names = getAllByRole('checkbox').map(box => box.getAttribute('aria-label'))
    expect(names).toEqual(['Mix the chorus', 'Check the low end'])
  })

  it('marks the table cells that hold text', () => {
    const { getByText } = render(
      <Table>
        <tbody>
          <tr>
            <Td>
              A sentence with <Strong>a mark</Strong> in it
            </Td>
            <Td>五句长句，字密</Td>
            <Td>0:21–0:49</Td>
            <Td>1,024</Td>
            <Td>
              <Code>--a63-surface-page</Code>
            </Td>
          </tr>
        </tbody>
      </Table>
    )
    expect(getByText(/A sentence/)).toHaveAttribute('data-prose')
    expect(getByText('五句长句，字密')).toHaveAttribute('data-prose')
    expect(getByText('0:21–0:49')).not.toHaveAttribute('data-prose')
    expect(getByText('1,024')).not.toHaveAttribute('data-prose')
    expect(getByText('--a63-surface-page').closest('td')).not.toHaveAttribute('data-prose')
  })

  it('puts the inline hooks on inline elements', () => {
    const { container } = render(
      <P>
        <Strong>Strong</Strong> <Em>emphasis</Em> <A href="/next">link</A> <Code>code</Code>{' '}
        <Kbd>K</Kbd> <Mark>mark</Mark>
      </P>
    )
    expect(container.querySelector('strong')).toHaveClass('mdx-strong')
    expect(container.querySelector('em')).toHaveClass('mdx-em')
    expect(container.querySelector('a')).toHaveClass('mdx-link')
    expect(container.querySelector('code')).toHaveClass('mdx-inline-code')
    expect(container.querySelector('kbd')).toHaveClass('mdx-kbd')
    expect(container.querySelector('mark')).toHaveClass('mdx-mark')
  })

  it('drops the prose hooks for a skip class and inside an example', () => {
    const { container } = render(
      <>
        <H2 className="not-prose">Skipped</H2>
        <ExampleContext.Provider value={true}>
          <H3>Inside an example</H3>
        </ExampleContext.Provider>
      </>
    )
    expect(container.querySelector('h2')).not.toHaveClass('mdx-h2')
    expect(container.querySelector('h3')).toBeInTheDocument()
    expect(container.querySelector('h3')).not.toHaveClass('mdx-h3')
  })

  it('marks the article with its variant', () => {
    const article = (variant: 'article' | 'narrow' | 'docs') =>
      render(
        <MDXContentProvider variant={variant}>
          <P>Body</P>
        </MDXContentProvider>
      ).container.querySelector('[data-mdx-content]')
    expect(article('narrow')).toHaveClass('mdx', 'mdx-narrow')
    expect(article('docs')).toHaveClass('mdx', 'mdx-docs')
    const plain = article('article')
    expect(plain).toHaveClass('mdx')
    expect(plain).not.toHaveClass('mdx-narrow')
    expect(plain).not.toHaveClass('mdx-docs')
  })
})
