import type { ChatChangeStatus } from '@atom63/ui-foundation'
import { ChatChange, ChatChangeDetail } from '@atom63/ui-react'
import { useState } from 'react'

export default function ChatChangeDemo() {
  const [status, setStatus] = useState<ChatChangeStatus>('applied')
  return (
    <ChatChange
      className="w-full max-w-md"
      defaultOpen
      onRedo={() => setStatus('applied')}
      onUndo={() => setStatus('undone')}
      status={status}
      title="Moved the design review to Thursday"
    >
      <ChatChangeDetail from="Wed 10:00" label="Starts" to="Thu 14:00" />
      <ChatChangeDetail from="30 min" label="Length" to="45 min" />
    </ChatChange>
  )
}
