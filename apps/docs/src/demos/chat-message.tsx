import { Button, ChatMessage, ChatMessageList, CopyButton } from '@atom63/ui-react'
import { RefreshCw, ThumbsUp } from 'lucide-react'

const REPLY =
  'Tuesday to Thursday. Flights are about $90 cheaper than the weekend, and the forecast is dry on all three days.'

export default function ChatMessageDemo() {
  return (
    <ChatMessageList aria-label="Conversation" className="w-full max-w-lg">
      <ChatMessage from="user">Which days are best for Oslo next month?</ChatMessage>
      <ChatMessage
        actions={
          <>
            <CopyButton label="Reply" size="icon-xs" value={REPLY} variant="ghost" />
            <Button aria-label="Good reply" size="icon-xs" tone="muted" variant="ghost">
              <ThumbsUp aria-hidden />
            </Button>
            <Button aria-label="Try again" size="icon-xs" tone="muted" variant="ghost">
              <RefreshCw aria-hidden />
            </Button>
          </>
        }
        from="assistant"
      >
        {REPLY}
      </ChatMessage>
    </ChatMessageList>
  )
}
