import { cleanup, render, screen } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ChatComposer, type ChatComposerProps } from './chat-composer'

/* A host that goes back to idle in the press that stops, so stop becomes send under the reader. */
function StoppingHost({
  onStop,
  ...props
}: Omit<ChatComposerProps, 'status'>): React.ReactElement {
  const [status, setStatus] = React.useState<'idle' | 'streaming'>('streaming')
  return (
    <ChatComposer
      {...props}
      onStop={() => {
        onStop?.()
        setStatus('idle')
      }}
      status={status}
    />
  )
}

afterEach(cleanup)

// The browser reads the button's type after React has already drawn send in its place, so only a
// real press shows whether stopping also submits the form.
describe('ChatComposer stop, with a real press', () => {
  const setup = () => {
    const onStop = vi.fn()
    const onSubmit = vi.fn()
    render(<StoppingHost defaultValue="Next" onStop={onStop} onSubmit={onSubmit} />)
    return { onStop, onSubmit, stop: screen.getByRole('button', { name: 'Stop response' }) }
  }

  it('does not send the draft on a click, and the next press does', async () => {
    const { onStop, onSubmit, stop } = setup()
    await userEvent.click(stop)
    expect(onStop).toHaveBeenCalledOnce()
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Send message' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(onSubmit).toHaveBeenCalledWith('Next')
  })

  it('does not send the draft on a double click', async () => {
    const { onStop, onSubmit, stop } = setup()
    await userEvent.dblClick(stop)
    expect(onStop).toHaveBeenCalledOnce()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it.each(['{Enter}', ' ', '{Enter>3/}'])('does not send the draft on the key %j', async key => {
    const { onStop, onSubmit, stop } = setup()
    stop.focus()
    await userEvent.keyboard(key)
    expect(onStop).toHaveBeenCalledOnce()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('does not start voice mode on a double click over an empty field', async () => {
    const onStop = vi.fn()
    const onVoice = vi.fn()
    render(<StoppingHost defaultValue="" onStop={onStop} onVoice={onVoice} />)
    await userEvent.dblClick(screen.getByRole('button', { name: 'Stop response' }))
    expect(onStop).toHaveBeenCalledOnce()
    expect(onVoice).not.toHaveBeenCalled()
  })
})
