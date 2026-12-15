'use client'

import { File, FileText, X } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../../lib/cn'
import { Button } from '../button'
import { Spinner } from '../spinner'

export type ChatAttachmentsProps = React.ComponentProps<'ul'>

/*
 * The files sent with a message, or waiting in a composer to be sent: a row of
 * ChatAttachment chips that wraps. In a composer it sits above the input; in a
 * user turn it sits above the bubble, on the same side.
 */
export function ChatAttachments({ className, ...props }: ChatAttachmentsProps): React.ReactElement {
  return (
    <ul className={cn('a63-ChatAttachments', className)} data-slot="chat-attachments" {...props} />
  )
}

export type ChatAttachmentProps = Omit<React.ComponentProps<'li'>, 'title'> & {
  /** The file is still being read or uploaded: a spinner takes the preview's place. */
  busy?: boolean
  /** A line under the name. Defaults to the file's type, such as "PDF" or "PNG". */
  description?: React.ReactNode
  /** The file's name. */
  filename: string
  /** Replaces the file icon of a file that is not an image. */
  icon?: React.ReactNode
  /** The file's IANA media type, such as `image/png` or `application/pdf`. */
  mediaType: string
  /** Called by the remove button. Without it the chip has no remove button. */
  onRemove?: () => void
  /** The remove button's accessible name. Defaults to "Remove" and the file name. */
  removeLabel?: string
  /** The file's URL or data URL. An image shows it as its preview. */
  url?: string
}

const TYPE_NAMES: Record<string, string> = {
  'application/json': 'JSON',
  'application/msword': 'Word',
  'application/pdf': 'PDF',
  'application/zip': 'ZIP',
  'image/jpeg': 'JPEG',
  'image/svg+xml': 'SVG',
  'text/csv': 'CSV',
  'text/markdown': 'Markdown',
  'text/plain': 'Text',
  'video/quicktime': 'MOV',
}

/** A short name for a media type: "PDF", "PNG", "CSV"; the subtype in capitals otherwise. */
function typeName(mediaType: string): string {
  const known = TYPE_NAMES[mediaType.toLowerCase()]
  if (known) {
    return known
  }
  const subtype = mediaType
    .split('/')[1]
    ?.split(/[+;.-]/)
    .at(-1)
  return subtype ? subtype.toUpperCase() : 'File'
}

/*
 * One file: a square preview (the picture itself for an image, a file icon
 * otherwise), its name cut to one line, and its type under it. In a composer it
 * takes a remove button; in a sent message it has none. The preview fills the
 * chip's height, so a chip is two lines of type tall at every density.
 */
export function ChatAttachment({
  busy = false,
  className,
  description,
  filename,
  icon,
  mediaType,
  onRemove,
  removeLabel,
  url,
  ...props
}: ChatAttachmentProps): React.ReactElement {
  const isImage = mediaType.toLowerCase().startsWith('image/') && url !== undefined
  const preview = busy ? (
    <Spinner aria-hidden aria-label={undefined} role={undefined} />
  ) : isImage ? (
    <img alt="" className="a63-ChatAttachment-image" src={url} />
  ) : (
    (icon ??
    (mediaType.startsWith('text/') || mediaType === 'application/pdf' ? <FileText /> : <File />))
  )

  return (
    <li
      aria-busy={busy || undefined}
      className={cn('a63-ChatAttachment', className)}
      data-kind={isImage ? 'image' : 'file'}
      data-removable={onRemove ? '' : undefined}
      data-slot="chat-attachment"
      {...props}
    >
      <span
        aria-hidden="true"
        className="a63-ChatAttachment-preview"
        data-slot="chat-attachment-preview"
      >
        {preview}
      </span>
      <span className="a63-ChatAttachment-body">
        <span className="a63-ChatAttachment-name" data-slot="chat-attachment-name" title={filename}>
          {filename}
        </span>
        <span className="a63-ChatAttachment-description" data-slot="chat-attachment-description">
          {description ?? typeName(mediaType)}
        </span>
      </span>
      {onRemove ? (
        <Button
          aria-label={removeLabel ?? `Remove ${filename}`}
          className="a63-ChatAttachment-remove"
          data-slot="chat-attachment-remove"
          onClick={onRemove}
          size="icon-xs"
          tone="muted"
          type="button"
          variant="ghost"
        >
          <X aria-hidden />
        </Button>
      ) : null}
    </li>
  )
}
