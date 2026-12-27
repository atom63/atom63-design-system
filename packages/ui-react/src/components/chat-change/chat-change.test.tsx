import { fireEvent, render, screen } from '@testing-library/react'
import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'

import { ChatMessageList } from '../chat-message'
import { ChatChange, ChatChangeDetail, type ChatChangeProps } from './chat-change'

const title = 'Title from 60 to 110'
const compareButton = () => screen.getByRole('button', { name: 'Show before' })

/* A host that undoes and redoes. */
function Host(props: Partial<ChatChangeProps>): React.ReactElement {
  const [status, setStatus] = React.useState<'applied' | 'undone'>('applied')
  return (
    <ChatChange
      onRedo={() => setStatus('applied')}
      onUndo={() => setStatus('undone')}
      status={status}
      title={title}
      {...props}
    />
  )
}

describe('ChatChange', () => {
  it('is a group named by its sentence', () => {
    render(<ChatChange title={title} />)
    expect(screen.getByRole('group', { name: title })).toBeInTheDocument()
  })

  it('unfolds the details under the sentence', () => {
    const { rerender } = render(<ChatChange title={title} />)
    expect(screen.queryByRole('button')).toBeNull()
    rerender(
      <ChatChange title={title}>
        <ChatChangeDetail from="1.2" label="Line height" to="1.0" />
        <ChatChangeDetail label="Shadow" to="Soft" />
      </ChatChange>
    )
    const trigger = screen.getByRole('button', { name: title })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const [changed, added] = screen.getAllByRole('listitem')
    expect(changed).toHaveTextContent('Line height 1.2 to 1.0')
    expect(added).toHaveTextContent('Shadow Soft')
  })

  it('renders the thumbnail and the buttons only when given', () => {
    const { container, rerender } = render(<ChatChange title={title} />)
    const slot = (name: string) => container.querySelector(`[data-slot="chat-change-${name}"]`)
    expect(slot('media')).toBeNull()
    expect(slot('actions')).toBeNull()
    rerender(
      <ChatChange
        media={<img alt="" src="data:," />}
        onCompareChange={() => {}}
        onUndo={() => {}}
        title={title}
      />
    )
    expect(slot('media')).toHaveAttribute('aria-hidden', 'true')
    expect(compareButton()).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument()
  })

  it('takes the size of the transcript around it', () => {
    render(
      <ChatMessageList size="sm">
        <ChatChange title="Small" />
        <ChatChange size="md" title="Medium" />
      </ChatMessageList>
    )
    expect(screen.getByRole('group', { name: 'Small' })).toHaveAttribute('data-size', 'sm')
    expect(screen.getByRole('group', { name: 'Medium' })).toHaveAttribute('data-size', 'md')
  })

  it('turns undo into redo in the same button', () => {
    render(<Host />)
    const button = screen.getByRole('button', { name: 'Undo' })
    expect(button).toHaveAccessibleDescription(title)
    button.focus()
    fireEvent.click(button)
    expect(screen.getByRole('button', { name: 'Redo' })).toBe(button)
    expect(button).toHaveFocus()
    expect(screen.getByRole('group', { name: `Undone: ${title}` })).toHaveAttribute(
      'data-status',
      'undone'
    )
    fireEvent.click(button)
    expect(screen.getByRole('group', { name: title })).toHaveAttribute('data-status', 'applied')
  })

  it('shows how it was while the button is held', () => {
    const onCompareChange = vi.fn()
    render(<Host onCompareChange={onCompareChange} />)
    fireEvent.pointerDown(compareButton(), { button: 0 })
    expect(onCompareChange).toHaveBeenLastCalledWith(true)
    expect(compareButton()).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('How it was')).toBeInTheDocument()
    fireEvent.pointerUp(compareButton())
    // The click of that press.
    fireEvent.click(compareButton(), { detail: 1 })
    expect(onCompareChange.mock.calls).toEqual([[true], [false]])
    expect(screen.getByText(title)).toBeInTheDocument()
  })

  it.each([' ', 'Enter'])('shows how it was while a key is held: %j', key => {
    const onCompareChange = vi.fn()
    render(<Host onCompareChange={onCompareChange} />)
    // The browser clicks a button on these keys unless the press is prevented.
    expect(fireEvent.keyDown(compareButton(), { key })).toBe(false)
    fireEvent.keyDown(compareButton(), { key, repeat: true })
    expect(onCompareChange.mock.calls).toEqual([[true]])
    fireEvent.keyUp(compareButton(), { key })
    expect(onCompareChange.mock.calls).toEqual([[true], [false]])
  })

  it('stops comparing when the hold is lost', () => {
    const onCompareChange = vi.fn()
    const { rerender, unmount } = render(
      <ChatChange onCompareChange={onCompareChange} title={title} />
    )
    const hold = () => fireEvent.pointerDown(compareButton(), { button: 0 })
    hold()
    fireEvent.pointerCancel(compareButton())
    expect(onCompareChange).toHaveBeenLastCalledWith(false)
    hold()
    fireEvent.blur(compareButton())
    expect(onCompareChange).toHaveBeenLastCalledWith(false)
    hold()
    rerender(<ChatChange onCompareChange={onCompareChange} status="undone" title={title} />)
    expect(onCompareChange).toHaveBeenLastCalledWith(false)
    rerender(<ChatChange onCompareChange={onCompareChange} title={title} />)
    expect(onCompareChange).toHaveBeenLastCalledWith(false)
    hold()
    expect(onCompareChange).toHaveBeenLastCalledWith(true)
    unmount()
    expect(onCompareChange).toHaveBeenLastCalledWith(false)
  })

  it('toggles on a press that cannot hold', () => {
    const onCompareChange = vi.fn()
    render(<Host onCompareChange={onCompareChange} />)
    fireEvent.click(compareButton(), { detail: 0 })
    expect(onCompareChange).toHaveBeenLastCalledWith(true)
    fireEvent.click(compareButton(), { detail: 0 })
    expect(onCompareChange).toHaveBeenLastCalledWith(false)
  })
})
