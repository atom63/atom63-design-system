import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import '../../styles/index.css'
import { ChatMessage, ChatMessageList } from './chat-message'

afterEach(cleanup)

const transcript = (turns: readonly string[]) => (
  <ChatMessageList aria-label="Conversation">
    {turns.map(turn => (
      <ChatMessage from="user" key={turn} label={turn}>
        {turn}
      </ChatMessage>
    ))}
  </ChatMessageList>
)
const entries = (name: string) =>
  screen
    .getByRole('article', { name })
    .getAnimations()
    .map(animation => (animation as CSSTransition).transitionProperty)

const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
/** The list counts two frames before a new turn enters, and a turn two more until its mark goes. */
const listReady = () =>
  act(async () => {
    for (let i = 0; i < 4; i += 1) await frame()
  })

describe('ChatMessageList entries, with real transitions', () => {
  it('animates a turn that arrives, and not the ones it opened with', async () => {
    const { rerender } = render(transcript(['First', 'Second']))
    await listReady()
    expect(entries('First')).toEqual([])
    rerender(transcript(['First', 'Second', 'Third']))
    expect(entries('Third').sort()).toEqual(['opacity', 'translate'])
    expect(entries('Second')).toEqual([])
  })

  it('does not play them again when a hidden list is shown', async () => {
    const { rerender } = render(transcript(['First']))
    await listReady()
    rerender(transcript(['First', 'Second']))
    await listReady()
    const list = screen.getByRole('log')
    list.style.display = 'none'
    list.getBoundingClientRect()
    list.style.display = ''
    expect(entries('Second')).toEqual([])
  })
})
