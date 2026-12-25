import { ChatAttachment, type ChatAttachmentProps, ChatAttachments } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Chip(props: Partial<ChatAttachmentProps>) {
  return (
    <ChatAttachments aria-label="Files">
      <ChatAttachment filename="lease-2027.pdf" mediaType="application/pdf" {...props} />
    </ChatAttachments>
  )
}

export const figures: ComponentFigures = {
  anatomy: <Chip filename="lease.pdf" onRemove={() => {}} />,
  anatomyZoom: 2,
  base: <Chip />,
  parts: { remove: '.a63-ChatAttachment-remove' },
  states: {
    busy: <Chip busy description="Uploading…" />,
    removable: <Chip onRemove={() => {}} />,
  },
}
