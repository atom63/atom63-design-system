import { chatMessageContract } from '@atom63/ui-foundation'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ChatApproval } from '../chat-approval'
import { ChatSources } from '../chat-sources'
import { ChatStatus } from '../chat-status'
import { ChatSteps } from '../chat-steps'
import { ChatMessage, ChatMessageList } from './chat-message'

describe('ChatMessage', () => {
  it('renders an article named after who is speaking', () => {
    render(
      <ChatMessageList aria-label="Conversation">
        <ChatMessage from="user">Hello</ChatMessage>
        <ChatMessage from="assistant">Hi, how can I help?</ChatMessage>
      </ChatMessageList>
    )
    expect(screen.getByRole('log', { name: 'Conversation' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'You' })).toHaveTextContent('Hello')
    expect(screen.getByRole('article', { name: 'Assistant' })).toHaveTextContent(
      'Hi, how can I help?'
    )
  })

  it('draws a quote above the words', () => {
    render(
      <ChatMessage from="user" quote="Answer the press first.">
        Why does that matter?
      </ChatMessage>
    )
    const quote = screen.getByText('Answer the press first.')
    expect(quote.tagName).toBe('BLOCKQUOTE')
    expect(screen.getByRole('article')).toHaveTextContent(
      'Answer the press first.Why does that matter?'
    )
  })

  it('draws the user as a bubble and the assistant plain by default', () => {
    render(
      <>
        <ChatMessage appearance="plain" from="user">
          Hello
        </ChatMessage>
        <ChatMessage from="assistant">Hi</ChatMessage>
        <ChatMessage appearance="bubble" from="assistant">
          Hi again
        </ChatMessage>
      </>
    )
    const [user, plain, bubble] = screen.getAllByRole('article')
    expect(user).toHaveAttribute('data-role', 'user')
    expect(user).toHaveAttribute('data-appearance', 'bubble')
    expect(plain).toHaveAttribute('data-appearance', chatMessageContract.defaultAppearance)
    expect(bubble).toHaveAttribute('data-appearance', 'bubble')
  })

  it('renders the avatar and actions slots only when given', () => {
    const { container, rerender } = render(<ChatMessage from="assistant">Hi</ChatMessage>)
    expect(container.querySelector('[data-slot="chat-message-avatar"]')).toBeNull()
    expect(container.querySelector('[data-slot="chat-message-actions"]')).toBeNull()

    rerender(
      <ChatMessage actions={<button type="button">Copy</button>} avatar="A" from="assistant">
        Hi
      </ChatMessage>
    )
    expect(container.querySelector('[data-slot="chat-message-avatar"]')).toHaveTextContent('A')
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument()
  })

  it('marks a streaming reply busy and takes a custom label', () => {
    render(
      <ChatMessage label="Sidekick" from="assistant" streaming>
        Thinking
      </ChatMessage>
    )
    const message = screen.getByRole('article', { name: 'Sidekick' })
    expect(message).toHaveAttribute('aria-busy', 'true')
    expect(message).toHaveAttribute('data-streaming', '')
  })

  it('shows why a reply failed and marks the error state', () => {
    const { container, rerender } = render(
      <ChatMessage error="The connection was lost." from="assistant">
        Compared with last year
      </ChatMessage>
    )
    const message = screen.getByRole('article', { name: 'Assistant' })
    expect(message).toHaveAttribute('data-state', 'error')
    expect(container.querySelector('[data-slot="chat-message-error"]')).toHaveTextContent(
      'The connection was lost.'
    )
    expect(message).toHaveTextContent('Compared with last year')

    rerender(<ChatMessage error="Something went wrong." from="assistant" />)
    expect(container.querySelector('[data-slot="chat-message-content"]')).toBeNull()
    rerender(
      <ChatMessage error="Something went wrong." from="assistant">
        {''}
      </ChatMessage>
    )
    expect(container.querySelector('[data-slot="chat-message-content"]')).toBeNull()

    rerender(<ChatMessage from="assistant">Hi</ChatMessage>)
    expect(message).toHaveAttribute('data-state', 'rest')
    expect(container.querySelector('[data-slot="chat-message-error"]')).toBeNull()
  })

  it('draws attachments before the content, outside the bubble', () => {
    const { container } = render(
      <ChatMessage attachments={<span>chart.png</span>} from="user">
        What is this?
      </ChatMessage>
    )
    const body = container.querySelector('[data-slot="chat-message-body"]')
    const attachments = container.querySelector('[data-slot="chat-message-attachments"]')
    const content = container.querySelector('[data-slot="chat-message-content"]')
    expect(body?.firstElementChild).toBe(attachments)
    expect(content).not.toContainElement(attachments as HTMLElement)
    expect(attachments).toHaveTextContent('chart.png')
  })
})

describe('ChatMessageList size', () => {
  it('gives its size to every chat component in it', () => {
    const { container } = render(
      <ChatMessageList aria-label="Conversation" size="sm">
        <ChatMessage from="assistant">
          <ChatSteps label="Used 2 tools" />
          <ChatSources label="Used 1 source" />
          <ChatApproval title="Delete 3 drafts?" />
          <ChatStatus>Reading</ChatStatus>
        </ChatMessage>
        <ChatMessage from="user" size="md">
          Hello
        </ChatMessage>
      </ChatMessageList>
    )
    const size = (slot: string) =>
      [...container.querySelectorAll(`[data-slot="${slot}"]`)].map(element =>
        element.getAttribute('data-size')
      )
    expect(size('chat-message')).toEqual(['sm', 'md'])
    for (const slot of ['chat-steps', 'chat-sources', 'chat-approval', 'chat-status']) {
      expect(size(slot)).toEqual(['sm'])
    }
  })

  it('is md on its own', () => {
    render(<ChatMessage from="user">Hello</ChatMessage>)
    expect(screen.getByRole('article')).toHaveAttribute(
      'data-size',
      chatMessageContract.defaultSize
    )
  })
})
