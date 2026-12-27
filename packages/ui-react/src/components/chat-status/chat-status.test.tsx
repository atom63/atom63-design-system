import { chatStatusContract } from '@atom63/ui-foundation'
import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ChatMessage } from '../chat-message/chat-message'
import { ChatStatus } from './chat-status'

const reduceMotion = vi.hoisted(() => ({ current: false }))
vi.mock('motion/react', async importOriginal => ({
  ...(await importOriginal<typeof import('motion/react')>()),
  useReducedMotion: () => reduceMotion.current,
}))

const slot = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLElement>(`[data-slot="${name}"]`)

afterEach(() => {
  reduceMotion.current = false
  vi.useRealTimers()
})

describe('ChatStatus', () => {
  it('mounts an empty polite status, then fills it with the words', () => {
    vi.useFakeTimers()
    const { container, rerender } = render(<ChatStatus>Reading the page</ChatStatus>)
    const status = screen.getByRole('status')
    expect(status).toBeEmptyDOMElement()
    act(() => vi.advanceTimersByTime(100))
    expect(status).toHaveTextContent(/^Reading the page$/)
    expect(slot(container, 'chat-status-label')).toHaveAttribute('aria-hidden', 'true')
    rerender(<ChatStatus>Checking contrast</ChatStatus>)
    expect(screen.getByRole('status')).toBe(status)
    expect(status).toHaveTextContent(/^Checking contrast$/)
  })

  it('is plain text without a live region when announce is off', () => {
    const { container } = render(<ChatStatus announce={false}>Reading the page</ChatStatus>)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(slot(container, 'chat-status-label')).not.toHaveAttribute('aria-hidden')
    expect(screen.getByText('Reading the page')).toBeInTheDocument()
  })

  it('is not held back by a streaming ChatMessage around it', () => {
    render(
      <ChatMessage from="assistant" streaming>
        <ChatStatus>Reading the page</ChatStatus>
      </ChatMessage>
    )
    expect(screen.getByRole('article')).not.toHaveAttribute('aria-busy')
  })

  it('swaps the words at once with reduced motion', () => {
    reduceMotion.current = true
    const { rerender } = render(<ChatStatus announce={false}>Reading</ChatStatus>)
    rerender(<ChatStatus announce={false}>Checking</ChatStatus>)
    expect(screen.queryByText('Reading')).not.toBeInTheDocument()
    expect(screen.getByText('Checking')).toBeInTheDocument()
  })

  it('counts the seconds while working and drops them after', () => {
    vi.useFakeTimers()
    const startedAt = Date.now() - 58_000
    const { container, rerender } = render(<ChatStatus startedAt={startedAt}>Reading</ChatStatus>)
    act(() => vi.advanceTimersByTime(0))
    const elapsed = slot(container, 'chat-status-elapsed')
    expect(elapsed).toHaveTextContent('58s')
    expect(elapsed).toHaveAttribute('aria-hidden', 'true')
    act(() => vi.advanceTimersByTime(6000))
    expect(elapsed).toHaveTextContent('1m 04s')
    rerender(
      <ChatStatus startedAt={new Date(startedAt)} status="stopped">
        Stopped
      </ChatStatus>
    )
    expect(slot(container, 'chat-status-elapsed')).toBeNull()
  })

  it('brings an icon for each status but working, which the host can replace', () => {
    for (const status of chatStatusContract.statuses) {
      const { container, unmount } = render(<ChatStatus status={status}>Words</ChatStatus>)
      const icon = slot(container, 'chat-status-icon')
      if (status === 'working') expect(icon).toBeNull()
      else expect(icon?.querySelector('svg')).toBeInTheDocument()
      unmount()
    }
    const { container, rerender } = render(
      <ChatStatus icon={<i data-testid="mine" />} status="blocked">
        Words
      </ChatStatus>
    )
    expect(slot(container, 'chat-status-icon')).toContainElement(screen.getByTestId('mine'))
    rerender(
      <ChatStatus icon={null} status="blocked">
        Words
      </ChatStatus>
    )
    expect(slot(container, 'chat-status-icon')).toBeNull()
  })

  it('keeps its action outside the status region', () => {
    render(
      <ChatStatus action={<button type="button">Continue</button>} status="stopped">
        Stopped
      </ChatStatus>
    )
    expect(screen.getByRole('status')).not.toContainElement(
      screen.getByRole('button', { name: 'Continue' })
    )
  })
})
