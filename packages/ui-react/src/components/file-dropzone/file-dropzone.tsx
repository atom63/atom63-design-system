'use client'

import { type FileDropzoneOrientation, fileDropzoneContract } from '@atom63/ui-foundation'
import { Upload } from 'lucide-react'
import * as React from 'react'

import { cn } from '../../lib/cn'
import { mergeRefs } from '../../lib/merge-refs'
import { Spinner } from '../spinner'

export type FileDropzoneProps = Omit<React.ComponentProps<'div'>, 'onChange' | 'title'> & {
  /** What to do here, such as "Drop a photo or choose one". It names the file input. */
  label: React.ReactNode
  /** Shown in place of `label` while files are dragged over the zone, such as "Release to add". */
  draggingLabel?: React.ReactNode
  /** Which files fit, such as "JPEG, PNG or WebP, up to 20 MB". It describes the file input. */
  description?: React.ReactNode
  /** Replaces the upload icon; `null` shows none. A Spinner takes its place while `busy`. */
  icon?: React.ReactNode
  orientation?: FileDropzoneOrientation
  /** The file input's `accept` list (`image/*`, `.pdf`, `text/csv`). Drops are filtered by it too. */
  accept?: string
  /** Take several files at once. Without it, only the first accepted file is taken. */
  multiple?: boolean
  disabled?: boolean
  /** Files are being read or uploaded: the zone takes none until it is done. */
  busy?: boolean
  invalid?: boolean
  /** The file input's name, for a form that submits the files itself. */
  name?: string
  /** The file input's id, so a separate `<Label htmlFor>` can name it. */
  id?: string
  /** The files taken, dropped or chosen, that match `accept`. */
  onFilesChange?: (files: File[]) => void
  /** Files left out: those that do not match `accept`, and extra files when `multiple` is off. */
  onFilesRejected?: (files: File[]) => void
  inputProps?: Omit<
    React.ComponentProps<'input'>,
    'type' | 'accept' | 'multiple' | 'disabled' | 'name' | 'id'
  >
}

/** Whether a file matches an `accept` list: MIME types, `type/*` wildcards and extensions. */
function matchesAccept(file: File, accept: string | undefined): boolean {
  const patterns = (accept ?? '')
    .split(',')
    .map(pattern => pattern.trim().toLowerCase())
    .filter(Boolean)
  if (patterns.length === 0) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return patterns.some(pattern => {
    if (pattern.startsWith('.')) return name.endsWith(pattern)
    if (pattern.endsWith('/*')) return type.startsWith(pattern.slice(0, -1))
    return type === pattern
  })
}

function carriesFiles(event: React.DragEvent): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes('Files')
}

/*
 * A zone that takes files dropped onto it or chosen with the system picker. The
 * native file input covers the zone, invisible, so a click, Enter or Space opens
 * the picker and assistive technology announces a file button named by `label`.
 * Drops are filtered by `accept` and reported through onFilesChange and
 * onFilesRejected; the zone keeps no files of its own, so the caller shows what
 * was taken. It is not an upload queue: progress and previews stay with the caller.
 */
export function FileDropzone({
  label,
  draggingLabel,
  description,
  icon,
  orientation = fileDropzoneContract.defaultOrientation,
  accept,
  multiple = false,
  disabled = false,
  busy = false,
  invalid = false,
  name,
  id,
  onFilesChange,
  onFilesRejected,
  inputProps,
  className,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  ...props
}: FileDropzoneProps): React.ReactElement {
  const labelId = React.useId()
  const descriptionId = React.useId()
  const depth = React.useRef(0)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const callerRef = inputProps?.ref
  const ref = React.useMemo(() => mergeRefs(inputRef, callerRef), [callerRef])
  const [dragging, setDragging] = React.useState(false)
  const blocked = disabled || busy

  const take = (list: FileList | null | undefined, dropped = false) => {
    const files = Array.from(list ?? [])
    const matching = files.filter(file => matchesAccept(file, accept))
    const taken = multiple ? matching : matching.slice(0, 1)
    const rejected = files.filter(file => !taken.includes(file))
    // A form submits the files from the input. The picker puts them there; a drop does not.
    if (dropped && name !== undefined && taken.length > 0 && inputRef.current) {
      const transfer = new DataTransfer()
      for (const file of taken) transfer.items.add(file)
      inputRef.current.files = transfer.files
    }
    if (taken.length > 0) onFilesChange?.(taken)
    if (rejected.length > 0) onFilesRejected?.(rejected)
  }

  const endDrag = () => {
    depth.current = 0
    setDragging(false)
  }

  return (
    <div
      aria-busy={busy || undefined}
      // Marks the zone's text as part of a disabled control, as a disabled
      // input's own label is.
      aria-disabled={disabled || undefined}
      className={cn('a63-FileDropzone', className)}
      data-busy={busy || undefined}
      data-disabled={disabled || undefined}
      data-dragging={dragging || undefined}
      data-invalid={invalid || undefined}
      data-orientation={orientation}
      data-slot="file-dropzone"
      onDragEnter={event => {
        onDragEnter?.(event)
        if (blocked || !carriesFiles(event)) return
        event.preventDefault()
        depth.current += 1
        setDragging(true)
      }}
      onDragOver={event => {
        onDragOver?.(event)
        if (!carriesFiles(event)) return
        // Always claim a file drag, so a drop on a disabled zone does not open
        // the file in the browser tab; the cursor says it will not be taken.
        event.preventDefault()
        event.dataTransfer.dropEffect = blocked ? 'none' : 'copy'
      }}
      onDragLeave={event => {
        onDragLeave?.(event)
        if (!carriesFiles(event)) return
        depth.current -= 1
        if (depth.current <= 0) endDrag()
      }}
      onDrop={event => {
        onDrop?.(event)
        if (!carriesFiles(event)) return
        event.preventDefault()
        endDrag()
        if (!blocked) take(event.dataTransfer.files, true)
      }}
      {...props}
    >
      {busy || icon !== null ? (
        <span aria-hidden className="a63-FileDropzone-icon" data-slot="file-dropzone-icon">
          {busy ? <Spinner /> : (icon ?? <Upload />)}
        </span>
      ) : null}
      <span className="a63-FileDropzone-text">
        <span className="a63-FileDropzone-label" data-slot="file-dropzone-label" id={labelId}>
          {dragging && draggingLabel ? draggingLabel : label}
        </span>
        {description ? (
          <span
            className="a63-FileDropzone-description"
            data-slot="file-dropzone-description"
            id={descriptionId}
          >
            {description}
          </span>
        ) : null}
      </span>
      <input
        aria-describedby={description ? descriptionId : undefined}
        aria-invalid={invalid || undefined}
        aria-labelledby={labelId}
        {...inputProps}
        accept={accept}
        className={cn('a63-FileDropzone-input', inputProps?.className)}
        data-slot="file-dropzone-input"
        disabled={blocked}
        id={id}
        multiple={multiple}
        name={name}
        onChange={event => {
          inputProps?.onChange?.(event)
          take(event.target.files)
          // Clear the input, so choosing the same file again reports it again,
          // unless a form submits the files from it.
          if (name === undefined) event.target.value = ''
        }}
        ref={ref}
        type="file"
      />
    </div>
  )
}
