import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ChatApproval } from './chat-approval'

describe('ChatApproval', () => {
  it('is a group named by its title', () => {
    render(<ChatApproval title="Delete 3 drafts?">Removes them from /drafts.</ChatApproval>)
    const group = screen.getByRole('group', { name: 'Delete 3 drafts?' })
    expect(group).toHaveAttribute('data-status', 'requested')
    expect(group).toHaveTextContent('Removes them from /drafts.')
  })

  it('calls the host when the person allows or denies', () => {
    const onAllow = vi.fn()
    const onDeny = vi.fn()
    render(<ChatApproval onAllow={onAllow} onDeny={onDeny} title="Send the invoice?" />)

    fireEvent.click(screen.getByRole('button', { name: 'Deny' }))
    fireEvent.click(screen.getByRole('button', { name: 'Allow' }))

    expect(onDeny).toHaveBeenCalledTimes(1)
    expect(onAllow).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('group')).toHaveAttribute('data-status', 'requested')
  })

  it('shows the answer in place of the actions', () => {
    const { rerender } = render(<ChatApproval status="allowed" title="Send the invoice?" />)
    expect(screen.queryByRole('button')).toBeNull()
    const result = screen.getByText('Allowed')
    expect(result.closest('[aria-live="polite"]')).not.toBeNull()

    rerender(
      <ChatApproval resultLabel="Denied: keep it" status="denied" title="Send the invoice?" />
    )
    expect(screen.getByText('Denied: keep it')).toHaveAttribute('data-slot', 'chat-approval-result')
  })

  it('moves keyboard focus to the result', () => {
    const { rerender } = render(<ChatApproval title="Delete 3 drafts?" />)
    screen.getByRole('button', { name: 'Allow' }).focus()

    rerender(<ChatApproval status="allowed" title="Delete 3 drafts?" />)

    expect(screen.getByText('Allowed')).toHaveFocus()
  })

  it('leaves focus alone when it was elsewhere', () => {
    const { rerender } = render(
      <>
        <input aria-label="Composer" />
        <ChatApproval title="Delete 3 drafts?" />
      </>
    )
    screen.getByRole('textbox').focus()
    rerender(
      <>
        <input aria-label="Composer" />
        <ChatApproval status="denied" title="Delete 3 drafts?" />
      </>
    )
    expect(screen.getByRole('textbox')).toHaveFocus()
  })
})
