import { ChatAttachment, ChatAttachments, ChatComposer } from '@atom63/ui-react'
import { useState } from 'react'

const KITCHEN = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#f1dfc8"/><rect x="14" y="10" width="30" height="30" rx="2" fill="#9cc7dc"/><path d="M29 10v30M14 25h30" stroke="#fff" stroke-width="2"/><path d="M60 0v16" stroke="#4a4038" stroke-width="2"/><path d="M50 26a10 10 0 0 1 20 0z" fill="#e08a4f"/><rect y="50" width="80" height="6" fill="#8a5f43"/><rect y="56" width="80" height="24" fill="#5b7f74"/><path d="M40 56v24" stroke="#4a685f" stroke-width="2"/></svg>'
)}`

const FILES = [
  { filename: 'lease.pdf', mediaType: 'application/pdf' },
  { filename: 'kitchen.jpg', mediaType: 'image/jpeg', url: KITCHEN },
  {
    busy: true,
    description: 'Uploading…',
    filename: 'costs.csv',
    mediaType: 'text/csv',
  },
]

export default function ChatAttachmentDemo() {
  const [files, setFiles] = useState(FILES)
  return (
    <div className="grid w-full max-w-lg grid-cols-1 gap-item">
      <ChatAttachments aria-label="Files to send">
        {files.map(file => (
          <ChatAttachment
            {...file}
            key={file.filename}
            onRemove={() => setFiles(files.filter(other => other !== file))}
          />
        ))}
      </ChatAttachments>
      <ChatComposer defaultValue="Can we afford this flat?" label="Message" />
    </div>
  )
}
