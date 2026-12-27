import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import '../../styles/index.css'
import { ChatStatus } from './chat-status'

afterEach(cleanup)

// jsdom runs no animation, so only a browser ends the exit that takes the old words away.
describe('ChatStatus words, with real animations', () => {
  it('keeps the old words until they have left', async () => {
    const { rerender } = render(<ChatStatus announce={false}>Reading</ChatStatus>)
    rerender(<ChatStatus announce={false}>Checking</ChatStatus>)
    const leaving = screen.getByText('Reading')
    expect(leaving).toHaveAttribute('aria-hidden', 'true')
    // Both in one cell, so the line does not move while they swap.
    expect(leaving.parentElement).toBe(screen.getByText('Checking').parentElement)
    await expect.poll(() => screen.queryByText('Reading')).toBeNull()
    expect(screen.getByText('Checking')).toBeVisible()
  })
})
