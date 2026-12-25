// @vitest-environment jsdom

import { render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { describe, expect, it } from 'vitest'
import { DestinationIndicator, DestinationLink } from './destination-link'

function RouterLink({ children, href, ...props }: ComponentProps<'a'>) {
  return (
    <a data-router-link="" href={href} {...props}>
      {children ?? <span className="sr-only">Router link</span>}
    </a>
  )
}

describe('DestinationLink', () => {
  it('rests in the neutral tone by default and takes tone="muted"', () => {
    render(
      <>
        <DestinationLink href="/a" kind="internal">
          Neutral
        </DestinationLink>
        <DestinationLink href="/b" kind="internal" tone="muted">
          Muted
        </DestinationLink>
      </>
    )
    expect(screen.getByRole('link', { name: 'Neutral' })).toHaveAttribute('data-tone', 'neutral')
    expect(screen.getByRole('link', { name: 'Muted' })).toHaveAttribute('data-tone', 'muted')
  })

  it('carries the link recipe class and merges a consumer class', () => {
    render(
      <DestinationLink className="extra" href="/projects" kind="internal">
        Projects
      </DestinationLink>
    )
    const link = screen.getByRole('link', { name: 'Projects' })
    expect(link).toHaveClass('a63-DestinationLink', 'extra')
    // Plain by default: the recipe underlines only `[data-variant='inline']`.
    expect(link).not.toHaveAttribute('data-variant')
  })

  it('renders internal destinations through the supplied router link', () => {
    render(
      <DestinationLink
        aria-label="View project"
        href="/projects/atom63"
        kind="internal"
        render={<RouterLink href="/projects/atom63" />}
        variant="inline"
      />
    )

    const link = screen.getByRole('link', { name: 'View project' })
    expect(link.hasAttribute('data-router-link')).toBe(true)
    expect(link).toHaveAttribute('data-variant', 'inline')
    expect(link).toHaveAttribute('href', '/projects/atom63')
    expect(link.hasAttribute('target')).toBe(false)
    expect(link.hasAttribute('rel')).toBe(false)
  })

  it('enforces native new-tab semantics for external destinations', () => {
    render(<DestinationLink aria-label="View source" href="https://example.com" kind="external" />)

    const link = screen.getByRole('link', { name: 'View source (opens in new tab)' })
    expect(link.hasAttribute('data-router-link')).toBe(false)
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
  })

  it('announces external behavior when the visible child provides the label', () => {
    render(
      <DestinationLink href="https://example.com" kind="external">
        View source
      </DestinationLink>
    )

    const link = screen.getByRole('link', { name: /^View source\s*\(opens in new tab\)$/ })
    expect(link).toHaveTextContent('View source (opens in new tab)')
    // A space of its own after the label would carry the underline past the last word.
    expect(link.firstChild?.textContent).toBe('View source')
    expect(link.childNodes).toHaveLength(2)
  })
})

describe('DestinationIndicator', () => {
  it('exposes the destination kind on its icon', () => {
    const { container, rerender } = render(<DestinationIndicator kind="internal" />)
    expect(container.querySelector('[data-destination-kind="internal"]')).not.toBeNull()

    rerender(<DestinationIndicator kind="external" />)
    expect(container.querySelector('[data-destination-kind="external"]')).not.toBeNull()
  })
})
