import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ChatComposer } from './chat-composer'

describe('ChatComposer', () => {
  it('sends on Enter, clears its own value, and keeps Shift+Enter for a new line', () => {
    const onSubmit = vi.fn()
    render(<ChatComposer onSubmit={onSubmit} />)
    const field = screen.getByRole('textbox', { name: 'Message' })

    fireEvent.change(field, { target: { value: 'Hello' } })
    fireEvent.keyDown(field, { key: 'Enter', shiftKey: true })
    expect(onSubmit).not.toHaveBeenCalled()

    fireEvent.keyDown(field, { key: 'Enter' })
    expect(onSubmit).toHaveBeenCalledWith('Hello')
    expect(field).toHaveValue('')
  })

  it('does not send while an input method is composing', () => {
    const onSubmit = vi.fn()
    render(<ChatComposer defaultValue="こんにちは" onSubmit={onSubmit} />)
    fireEvent.keyDown(screen.getByRole('textbox'), { isComposing: true, key: 'Enter' })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  // Safari ends the composition before it reports the Enter that picked the word: `isComposing` is
  // already false there, and only the key code still says that the input method took the key.
  it('does not send the Enter that picks a word in Safari', () => {
    const onSubmit = vi.fn()
    render(<ChatComposer defaultValue="こんにちは" onSubmit={onSubmit} />)
    const field = screen.getByRole('textbox')
    fireEvent.keyDown(field, { isComposing: false, key: 'Enter', keyCode: 229 })
    expect(onSubmit).not.toHaveBeenCalled()
    fireEvent.keyDown(field, { key: 'Enter', keyCode: 13 })
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('leaves Escape to the input method while it is composing', () => {
    const onStop = vi.fn()
    render(<ChatComposer defaultValue="こんにちは" onStop={onStop} status="streaming" />)
    const field = screen.getByRole('textbox')
    fireEvent.keyDown(field, { isComposing: true, key: 'Escape' })
    fireEvent.keyDown(field, { isComposing: false, key: 'Escape', keyCode: 229 })
    expect(onStop).not.toHaveBeenCalled()
  })

  it('enables the send button only when there is text', () => {
    const onSubmit = vi.fn()
    render(<ChatComposer onSubmit={onSubmit} />)
    const send = screen.getByRole('button', { name: 'Send message' })
    expect(send).toBeDisabled()

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '   ' } })
    expect(send).toBeDisabled()

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Hi' } })
    expect(send).toBeEnabled()
    fireEvent.click(send)
    expect(onSubmit).toHaveBeenCalledWith('Hi')
  })

  it('shows a stop button while streaming, and Enter does not send', () => {
    const onStop = vi.fn()
    const onSubmit = vi.fn()
    render(
      <ChatComposer defaultValue="Next" onStop={onStop} onSubmit={onSubmit} status="streaming" />
    )
    expect(screen.queryByRole('button', { name: 'Send message' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Stop response' }))
    expect(onStop).toHaveBeenCalledOnce()

    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' })
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('textbox')).toHaveValue('Next')
  })

  it('leaves a controlled value to the host', () => {
    const onSubmit = vi.fn()
    const onValueChange = vi.fn()
    render(<ChatComposer onSubmit={onSubmit} onValueChange={onValueChange} value="Draft" />)
    const field = screen.getByRole('textbox')
    fireEvent.change(field, { target: { value: 'Draft 2' } })
    expect(onValueChange).toHaveBeenCalledWith('Draft 2')
    fireEvent.keyDown(field, { key: 'Enter' })
    expect(onSubmit).toHaveBeenCalledWith('Draft')
    expect(field).toHaveValue('Draft')
  })

  it('disables the field and renders the attach, actions and footnote slots', () => {
    render(
      <ChatComposer
        actions={<button type="button">Dictate</button>}
        attach={<button type="button">Attach</button>}
        defaultValue="Hi"
        disabled
        footnote="AI can make mistakes."
      />
    )
    expect(screen.getByRole('textbox')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Send message' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Attach' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dictate' })).toBeInTheDocument()
    expect(screen.getByText('AI can make mistakes.')).toBeInTheDocument()
  })
})

describe('ChatComposer layout', () => {
  it('is one inline row by default and grows into a block on a line break', () => {
    const { container } = render(<ChatComposer />)
    const form = container.querySelector('[data-slot="chat-composer"]')
    expect(form).toHaveAttribute('data-layout', 'inline')
    expect(form).not.toHaveAttribute('data-multiline')

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'One\nTwo' } })
    expect(form).toHaveAttribute('data-multiline')

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '' } })
    expect(form).not.toHaveAttribute('data-multiline')
  })

  it('starts as a block when its first value wraps, and goes back to one row when it is cleared', () => {
    // A field of 20px lines that holds 20 characters a line.
    const height = vi
      .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this instanceof HTMLTextAreaElement ? Math.ceil(this.value.length / 20) * 20 : 0
      })
    const long = 'A first value that is longer than one line'
    const textareaProps = { style: { lineHeight: '20px' } }
    const { container, rerender } = render(
      <ChatComposer textareaProps={textareaProps} value={long} />
    )
    const form = container.querySelector('[data-slot="chat-composer"]')
    expect(form).toHaveAttribute('data-multiline')
    rerender(<ChatComposer textareaProps={textareaProps} value="" />)
    expect(form).not.toHaveAttribute('data-multiline')
    rerender(<ChatComposer textareaProps={textareaProps} value={long} />)
    expect(form).toHaveAttribute('data-multiline')
    height.mockRestore()
  })

  it('stays one row while only its placeholder wraps', () => {
    // A narrow field: the placeholder takes three lines, a short message one.
    const height = vi
      .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this instanceof HTMLTextAreaElement && !this.value ? 60 : 20
      })
    const { container } = render(
      <ChatComposer
        placeholder="Ask anything about your trips and plans"
        textareaProps={{ style: { lineHeight: '20px' } }}
      />
    )
    const form = container.querySelector('[data-slot="chat-composer"]')
    expect(form).not.toHaveAttribute('data-multiline')
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'hi' } })
    expect(form).not.toHaveAttribute('data-multiline')
    height.mockRestore()
  })

  it("runs the cleanup of the host's ref", () => {
    const cleanup = vi.fn()
    const { unmount } = render(<ChatComposer textareaProps={{ ref: () => cleanup }} />)
    unmount()
    expect(cleanup).toHaveBeenCalledOnce()
  })

  it('keeps the stacked layout without a multiline flag', () => {
    const { container } = render(<ChatComposer defaultValue={'One\nTwo'} layout="stacked" />)
    const form = container.querySelector('[data-slot="chat-composer"]')
    expect(form).toHaveAttribute('data-layout', 'stacked')
    expect(form).not.toHaveAttribute('data-multiline')
  })

  it('shows a voice button in place of send while the field is empty', () => {
    const onVoice = vi.fn()
    render(<ChatComposer onVoice={onVoice} />)
    expect(screen.queryByRole('button', { name: 'Send message' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Start voice mode' }))
    expect(onVoice).toHaveBeenCalledOnce()

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Hi' } })
    expect(screen.queryByRole('button', { name: 'Start voice mode' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Send message' })).toBeEnabled()
  })

  it('on a touchscreen lets Enter add a line and sends only with the button', () => {
    const original = window.matchMedia
    window.matchMedia = ((query: string) => ({
      addEventListener: () => {},
      matches: query === '(pointer: coarse)',
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia
    try {
      const onSubmit = vi.fn()
      render(<ChatComposer onSubmit={onSubmit} />)
      const field = screen.getByRole('textbox', { name: 'Message' })
      expect(field).toHaveAttribute('enterkeyhint', 'enter')
      fireEvent.change(field, { target: { value: 'Line one' } })
      fireEvent.keyDown(field, { key: 'Enter' })
      expect(onSubmit).not.toHaveBeenCalled()
      fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
      expect(onSubmit).toHaveBeenCalledWith('Line one')
    } finally {
      window.matchMedia = original
    }
  })

  it('marks the Enter key as send while Enter sends, and honours submitOnEnter', () => {
    const onSubmit = vi.fn()
    const { rerender } = render(<ChatComposer onSubmit={onSubmit} />)
    const field = screen.getByRole('textbox', { name: 'Message' })
    expect(field).toHaveAttribute('enterkeyhint', 'send')
    rerender(<ChatComposer onSubmit={onSubmit} submitOnEnter={false} />)
    fireEvent.change(field, { target: { value: 'Hi' } })
    fireEvent.keyDown(field, { key: 'Enter' })
    expect(onSubmit).not.toHaveBeenCalled()
    expect(field).toHaveAttribute('enterkeyhint', 'enter')
  })

  it('stops a streaming reply on Escape', () => {
    const onStop = vi.fn()
    render(<ChatComposer onStop={onStop} status="streaming" />)
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' })
    expect(onStop).toHaveBeenCalledTimes(1)
  })

  it('brings back the recall value on Up arrow in an empty field only', () => {
    render(<ChatComposer recallValue="Last question" />)
    const field = screen.getByRole('textbox')
    fireEvent.keyDown(field, { key: 'ArrowUp' })
    expect(field).toHaveValue('Last question')

    fireEvent.change(field, { target: { value: 'Draft' } })
    fireEvent.keyDown(field, { key: 'ArrowUp' })
    expect(field).toHaveValue('Draft')
  })

  it('shows a quote and hands its removal to the host', async () => {
    const onQuoteRemove = vi.fn()
    const { rerender } = render(
      <ChatComposer onQuoteRemove={onQuoteRemove} quote="Answer the press first." />
    )
    expect(screen.getByText('Answer the press first.').tagName).toBe('BLOCKQUOTE')
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Answer the press first.')
    fireEvent.click(screen.getByRole('button', { name: 'Remove quote' }))
    expect(onQuoteRemove).toHaveBeenCalledOnce()
    expect(screen.getByRole('textbox')).toHaveFocus()

    rerender(<ChatComposer />)
    await waitFor(() => expect(screen.queryByText('Answer the press first.')).toBeNull())
  })

  it('gives a quote no remove button when the host cannot remove it', () => {
    render(<ChatComposer quote="Answer the press first." />)
    expect(screen.queryByRole('button', { name: 'Remove quote' })).toBeNull()
  })
})
