import { ChatMessage, ChatMessageList, ChatTypingIndicator } from '@atom63/ui-react'

export default function ChatTypingIndicatorDemo() {
  return (
    <ChatMessageList aria-label="Conversation" className="w-full max-w-sm">
      <ChatMessage from="user">Can you make the intro shorter?</ChatMessage>
      <ChatMessage from="assistant" streaming>
        <ChatTypingIndicator />
      </ChatMessage>
    </ChatMessageList>
  )
}
