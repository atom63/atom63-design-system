import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import '../../styles/index.css'
import { ChatStatus } from './chat-status'

afterEach(cleanup)

function animationOf(element: Element, name: string): Animation | undefined {
  return element
    .getAnimations()
    .find(animation => (animation as CSSAnimation).animationName === name)
}

function endOf(animation: Animation | undefined): number {
  return Number(animation?.effect?.getComputedTiming().endTime)
}

// jsdom runs no animation, so only a browser ends the exit that takes the old words away.
describe('ChatStatus words, with real animations', () => {
  it('keeps the old words until they have left', async () => {
    const { rerender } = render(<ChatStatus announce={false}>Reading</ChatStatus>)
    rerender(<ChatStatus announce={false}>Checking</ChatStatus>)
    const leaving = screen.getByText('Reading')
    expect(leaving).toHaveAttribute('aria-hidden', 'true')
    // Both in one cell, so the line does not move while they swap.
    expect(leaving.parentElement).toBe(screen.getByText('Checking').parentElement)
    const exit = animationOf(leaving, 'a63-chat-status-exit')
    const entry = animationOf(screen.getByText('Checking'), 'a63-chat-status-enter')
    // The entry goes on after the old words are gone. Read from the two lengths: looking at the entry
    // once the old words had left came too late on a busy machine.
    expect(endOf(entry)).toBeGreaterThan(endOf(exit))
    await expect.poll(() => screen.queryByText('Reading')).toBeNull()
    await entry?.finished
    expect(screen.getByText('Checking')).toBeVisible()
  })
})
