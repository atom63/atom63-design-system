import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ChatSource, ChatSources } from './chat-sources'

describe('ChatSources', () => {
  it('folds the sources under a disclosure button', () => {
    render(
      <ChatSources label="Used 2 sources">
        <ChatSource href="https://example.com/a" title="A" />
        <ChatSource href="https://example.com/b" title="B" />
      </ChatSources>
    )
    const trigger = screen.getByRole('button', { name: 'Used 2 sources' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('list')).toBeInTheDocument()
  })

  it('links a source and shows its host', () => {
    render(
      <ChatSources defaultOpen label="Sources">
        <ChatSource
          href="https://www.example.com/tokens"
          target="_blank"
          rel="noopener"
          title="Tokens"
        />
        <ChatSource description="Updated today" href="https://example.org/x" title="Other" />
      </ChatSources>
    )
    const link = screen.getByRole('link', { name: /Tokens/ })
    expect(link).toHaveAttribute('href', 'https://www.example.com/tokens')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveTextContent('example.com')
    expect(screen.getByRole('link', { name: /Other/ })).toHaveTextContent('Updated today')
  })

  it('renders a document with no link', () => {
    render(
      <ChatSources defaultOpen label="Sources">
        <ChatSource description="PDF, 12 pages" title="Q3 report" />
      </ChatSources>
    )
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.getByRole('listitem')).toHaveTextContent('Q3 reportPDF, 12 pages')
  })

  it('shows a single source by itself, with nothing to unfold', () => {
    render(
      <ChatSources label="Used 1 source">
        {[<ChatSource href="https://example.com/a" key="a" title="Press feedback" />]}
      </ChatSources>
    )
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByRole('list', { name: 'Used 1 source' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Press feedback/ })).toHaveTextContent('example.com')
  })
})
