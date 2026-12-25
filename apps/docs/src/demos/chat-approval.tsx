import type { ChatApprovalStatus } from '@atom63/ui-foundation'
import { ChatApproval } from '@atom63/ui-react'
import { CalendarClock } from 'lucide-react'
import { useState } from 'react'

export default function ChatApprovalDemo() {
  const [status, setStatus] = useState<ChatApprovalStatus>('requested')
  return (
    <ChatApproval
      className="w-full max-w-md"
      icon={<CalendarClock />}
      onAllow={() => setStatus('allowed')}
      onDeny={() => setStatus('denied')}
      status={status}
      title="Move the design review to Thursday at 14:00?"
    >
      Ada, Grace and 4 others get an updated invitation.
    </ChatApproval>
  )
}
