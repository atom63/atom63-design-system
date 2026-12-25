import { Button, ChatComposer } from '@atom63/ui-react'
import { Mic, Plus } from 'lucide-react'

export default function ChatComposerDemo() {
  return (
    <ChatComposer
      actions={
        <Button aria-label="Dictate" shape="round" size="icon-sm" variant="ghost">
          <Mic aria-hidden />
        </Button>
      }
      attach={
        <Button aria-label="Add a photo or file" shape="round" size="icon-sm" variant="ghost">
          <Plus aria-hidden />
        </Button>
      }
      className="w-full max-w-lg"
      defaultValue="Table for four, Friday"
      footnote="AI can make mistakes. Check times before you book."
      label="Message the travel assistant"
      placeholder="Ask about your trip"
    />
  )
}
