import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ChatAttachment, ChatAttachments } from './chat-attachment'

describe('ChatAttachment', () => {
  it('previews an image and names any other file by its type', () => {
    const { container } = render(
      <ChatAttachments>
        <ChatAttachment filename="chart.png" mediaType="image/png" url="data:image/png;base64,AA" />
        <ChatAttachment filename="q3.pdf" mediaType="application/pdf" />
        <ChatAttachment filename="notes.weird" mediaType="application/vnd.custom+xml" />
      </ChatAttachments>
    )
    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveAttribute('data-kind', 'image')
    expect(container.querySelector('img')).toHaveAttribute('alt', '')
    expect(items[0]).toHaveTextContent('chart.pngPNG')
    expect(items[1]).toHaveAttribute('data-kind', 'file')
    expect(items[1]).toHaveTextContent('q3.pdfPDF')
    expect(items[2]).toHaveTextContent('XML')
  })

  it('offers a named remove button only when the host can remove the file', () => {
    const onRemove = vi.fn()
    const { rerender } = render(
      <ChatAttachments>
        <ChatAttachment filename="q3.pdf" mediaType="application/pdf" onRemove={onRemove} />
      </ChatAttachments>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Remove q3.pdf' }))
    expect(onRemove).toHaveBeenCalledTimes(1)

    rerender(
      <ChatAttachments>
        <ChatAttachment filename="q3.pdf" mediaType="application/pdf" />
      </ChatAttachments>
    )
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('marks a file that is still uploading as busy', () => {
    render(
      <ChatAttachments>
        <ChatAttachment busy filename="big.mov" mediaType="video/quicktime" />
      </ChatAttachments>
    )
    expect(screen.getByRole('listitem')).toHaveAttribute('aria-busy', 'true')
  })
})
