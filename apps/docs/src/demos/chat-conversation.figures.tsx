import { ChatConversation, ChatMessage, ChatMessageList } from '@atom63/ui-react'
import { useEffect, useRef } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Conversation({ scrolledUp }: { scrolledUp?: boolean }) {
  const viewport = useRef<HTMLDivElement>(null)
  // The conversation opens at its latest turn; scroll back as a reader would.
  useEffect(() => {
    if (!scrolledUp) return
    const frame = requestAnimationFrame(() => viewport.current?.scrollTo({ top: 0 }))
    return () => cancelAnimationFrame(frame)
  }, [scrolledUp])

  return (
    <div className="flex h-64 w-full flex-col">
      <ChatConversation viewportRef={viewport}>
        <ChatMessageList aria-label="Conversation about Lisbon">
          <ChatMessage from="user">What do we do first in Lisbon?</ChatMessage>
          <ChatMessage from="assistant">
            Walk up to Alfama before it gets warm. The viewpoint at Santa Luzia is quiet until 10.
          </ChatMessage>
          <ChatMessage from="user">And for lunch?</ChatMessage>
          <ChatMessage from="assistant">
            The terraces along the river at Cais do Sodré. Most kitchens open at noon.
          </ChatMessage>
          <ChatMessage from="user">Is the tram worth it?</ChatMessage>
          <ChatMessage from="assistant">Yes, but take the 28 before 9 or after 18.</ChatMessage>
        </ChatMessageList>
      </ChatConversation>
    </div>
  )
}

export const figures: ComponentFigures = {
  anatomy: <Conversation scrolledUp />,
  base: <Conversation />,
  stateLayout: 'pair',
  states: {
    'reduced-motion': null,
    'scrolled-up': <Conversation scrolledUp />,
  },
}
