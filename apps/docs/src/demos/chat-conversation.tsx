import { ChatComposer, ChatConversation, ChatMessage, ChatMessageList } from '@atom63/ui-react'

export default function ChatConversationDemo() {
  return (
    <div className="flex h-96 w-full max-w-md flex-col gap-item">
      <ChatConversation>
        <ChatMessageList aria-label="Conversation about Lisbon">
          <ChatMessage from="user">We land in Lisbon at 8 on Saturday. What first?</ChatMessage>
          <ChatMessage from="assistant">
            Leave the bags at the hotel and walk up to Alfama before it gets warm. The viewpoint at
            Santa Luzia is quiet until 10.
          </ChatMessage>
          <ChatMessage from="user">And for lunch, somewhere we can sit outside?</ChatMessage>
          <ChatMessage from="assistant">
            Try the terraces along the river at Cais do Sodré. Grilled sardines are in season, and
            most kitchens open at noon.
          </ChatMessage>
          <ChatMessage from="user">Perfect. Is the tram worth it?</ChatMessage>
          <ChatMessage from="assistant">
            Yes, but take the 28 before 9 or after 18. In between, the queue is longer than the
            ride.
          </ChatMessage>
        </ChatMessageList>
      </ChatConversation>
      <ChatComposer label="Message" placeholder="Ask about your trip" />
    </div>
  )
}
