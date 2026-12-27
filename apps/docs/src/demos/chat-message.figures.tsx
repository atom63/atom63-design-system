import {
  Avatar,
  AvatarFallback,
  Button,
  ChatAttachment,
  ChatAttachments,
  ChatMessage,
  ChatMessageList,
  ChatTypingIndicator,
} from '@atom63/ui-react'
import { RefreshCw, Sparkles } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const RETRY = (
  <Button size="xs" tone="muted" variant="ghost">
    <RefreshCw aria-hidden />
    Try again
  </Button>
)

export const figures: ComponentFigures = {
  anatomy: (
    <ChatMessageList aria-label="Conversation" className="w-full">
      <ChatMessage
        attachments={
          <ChatAttachments>
            <ChatAttachment filename="oslo-hotels.pdf" mediaType="application/pdf" />
          </ChatAttachments>
        }
        from="user"
        quote="Hotels near the harbour"
      >
        Which of these is closest to the harbour?
      </ChatMessage>
      <ChatMessage
        actions={RETRY}
        avatar={
          <Avatar size="sm">
            <AvatarFallback>
              <Sparkles aria-hidden />
            </AvatarFallback>
          </Avatar>
        }
        error="The connection dropped before the reply was done."
        from="assistant"
      >
        The Thief, on Tjuvholmen. It is a four-minute walk to
      </ChatMessage>
    </ChatMessageList>
  ),
  base: (
    <ChatMessage className="w-full" from="assistant">
      The Thief is closest, a four-minute walk away.
    </ChatMessage>
  ),
  stateLayout: 'pair',
  states: {
    error: (
      <ChatMessage
        actions={RETRY}
        className="w-full"
        error="The connection dropped."
        from="assistant"
      >
        The Thief is closest, a
      </ChatMessage>
    ),
    streaming: (
      <ChatMessage className="w-full" from="assistant" streaming>
        The Thief is closest, a four-minute walk
        <ChatTypingIndicator className="ms-item" />
      </ChatMessage>
    ),
  },
}
