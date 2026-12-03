import { fileDropzoneContract } from '@atom63/ui-foundation'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { FileDropzone } from './file-dropzone'

const photo = new File(['a'], 'photo.png', { type: 'image/png' })
const second = new File(['b'], 'second.jpg', { type: 'image/jpeg' })
const notes = new File(['c'], 'notes.txt', { type: 'text/plain' })

function dataTransfer(files: File[]) {
  return { files, types: ['Files'], dropEffect: 'none' }
}

describe('FileDropzone', () => {
  it('renders a file input named by the label and described by the description', () => {
    const { container } = render(
      <FileDropzone description="PNG or JPEG" label="Drop a photo or choose one" />
    )
    const root = container.querySelector('[data-slot="file-dropzone"]')
    expect(root).toHaveAttribute('data-orientation', fileDropzoneContract.defaultOrientation)
    const input = screen.getByLabelText('Drop a photo or choose one')
    expect(input).toHaveAttribute('type', 'file')
    expect(input).toHaveAccessibleDescription('PNG or JPEG')
  })

  it.each(fileDropzoneContract.orientations)('applies orientation %s', orientation => {
    const { container } = render(<FileDropzone label="Add files" orientation={orientation} />)
    expect(container.querySelector('[data-slot="file-dropzone"]')).toHaveAttribute(
      'data-orientation',
      orientation
    )
  })

  it('reports chosen files and filters them by accept', () => {
    const onFilesChange = vi.fn()
    const onFilesRejected = vi.fn()
    render(
      <FileDropzone
        accept="image/*"
        label="Add photos"
        multiple
        onFilesChange={onFilesChange}
        onFilesRejected={onFilesRejected}
      />
    )
    fireEvent.change(screen.getByLabelText('Add photos'), {
      target: { files: [photo, notes, second] },
    })
    expect(onFilesChange).toHaveBeenCalledWith([photo, second])
    expect(onFilesRejected).toHaveBeenCalledWith([notes])
  })

  it('takes dropped files, one at a time without multiple', () => {
    const onFilesChange = vi.fn()
    const onFilesRejected = vi.fn()
    const { container } = render(
      <FileDropzone
        accept=".png,image/jpeg"
        label="Add a photo"
        onFilesChange={onFilesChange}
        onFilesRejected={onFilesRejected}
      />
    )
    const root = container.querySelector('[data-slot="file-dropzone"]') as HTMLElement
    fireEvent.dragEnter(root, { dataTransfer: dataTransfer([photo]) })
    expect(root).toHaveAttribute('data-dragging')
    fireEvent.drop(root, { dataTransfer: dataTransfer([photo, second, notes]) })
    expect(root).not.toHaveAttribute('data-dragging')
    expect(onFilesChange).toHaveBeenCalledWith([photo])
    expect(onFilesRejected).toHaveBeenCalledWith([second, notes])
  })

  it('shows the dragging label while files are over the zone', () => {
    const { container } = render(
      <FileDropzone draggingLabel="Release to add" label="Add a photo" />
    )
    const root = container.querySelector('[data-slot="file-dropzone"]') as HTMLElement
    fireEvent.dragEnter(root, { dataTransfer: dataTransfer([photo]) })
    expect(screen.getByText('Release to add')).toBeInTheDocument()
    fireEvent.dragLeave(root, { dataTransfer: dataTransfer([photo]) })
    expect(screen.getByText('Add a photo')).toBeInTheDocument()
  })

  it('takes nothing while disabled or busy', () => {
    const onFilesChange = vi.fn()
    const { container, rerender } = render(
      <FileDropzone disabled label="Add a photo" onFilesChange={onFilesChange} />
    )
    const root = container.querySelector('[data-slot="file-dropzone"]') as HTMLElement
    expect(screen.getByLabelText('Add a photo')).toBeDisabled()
    fireEvent.drop(root, { dataTransfer: dataTransfer([photo]) })
    rerender(<FileDropzone busy label="Add a photo" onFilesChange={onFilesChange} />)
    expect(root).toHaveAttribute('aria-busy', 'true')
    fireEvent.drop(root, { dataTransfer: dataTransfer([photo]) })
    expect(onFilesChange).not.toHaveBeenCalled()
  })

  it('lets the caller replace or hide the icon', () => {
    const { container, rerender } = render(
      <FileDropzone icon={<svg data-testid="custom" />} label="Add a photo" />
    )
    expect(screen.getByTestId('custom')).toBeInTheDocument()
    rerender(<FileDropzone icon={null} label="Add a photo" />)
    expect(container.querySelector('[data-slot="file-dropzone-icon"]')).toBeNull()
  })

  it('marks the input invalid', () => {
    render(<FileDropzone invalid label="Add a photo" />)
    expect(screen.getByLabelText('Add a photo')).toHaveAttribute('aria-invalid', 'true')
  })
})
