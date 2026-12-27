import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import '../../styles/index.css'
import { ChatSuggestions } from './chat-suggestions'

afterEach(cleanup)

const suggestions = (open: boolean) => (
  <ChatSuggestions
    data-testid="row"
    onSelect={() => {}}
    open={open}
    suggestions={['Summarize my week']}
  />
)

describe('ChatSuggestions exit, with a real animation', () => {
  it('fades out and unmounts when it closes', async () => {
    const { rerender } = render(suggestions(true))
    rerender(suggestions(false))
    const row = screen.getByTestId('row')
    expect(row).toHaveAttribute('inert')
    expect(row.getAnimations()).toHaveLength(1)
    await expect.poll(() => screen.queryByTestId('row')).toBeNull()
  })

  it('stays when it opens again before it has left', async () => {
    const { rerender } = render(suggestions(true))
    rerender(suggestions(false))
    rerender(suggestions(true))
    await new Promise(resolve => setTimeout(resolve, 400))
    expect(screen.getByRole('button', { name: 'Summarize my week' })).toBeVisible()
  })
})
