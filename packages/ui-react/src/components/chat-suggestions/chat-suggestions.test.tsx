import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ChatSuggestions } from './chat-suggestions'

const prompts = ['Summarize my week', 'What changed since Monday?']

describe('ChatSuggestions', () => {
  it('is a named group of buttons that hand their prompt to onSelect', () => {
    const onSelect = vi.fn()
    render(<ChatSuggestions onSelect={onSelect} suggestions={prompts} />)
    expect(screen.getByRole('group', { name: 'Suggestions' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'What changed since Monday?' }))
    expect(onSelect).toHaveBeenCalledWith('What changed since Monday?')
  })

  it('disables every suggestion', () => {
    render(<ChatSuggestions disabled onSelect={() => {}} suggestions={prompts} />)
    for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled()
  })

  it('renders nothing without suggestions', () => {
    const { container } = render(<ChatSuggestions onSelect={() => {}} suggestions={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('takes a name of the host', () => {
    render(<ChatSuggestions aria-label="Try asking" onSelect={() => {}} suggestions={prompts} />)
    expect(screen.getByRole('group', { name: 'Try asking' })).toBeInTheDocument()
  })

  it('renders nothing when it starts closed', () => {
    const { container } = render(
      <ChatSuggestions onSelect={() => {}} open={false} suggestions={prompts} />
    )
    expect(container).toBeEmptyDOMElement()
  })
})
