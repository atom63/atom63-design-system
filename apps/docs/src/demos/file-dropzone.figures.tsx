import { FileDropzone, type FileDropzoneProps } from '@atom63/ui-react'
import { useEffect, useRef } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Zone(props: Partial<FileDropzoneProps>) {
  return (
    <FileDropzone
      className="w-full"
      description="PDF or photo, up to 10 MB"
      draggingLabel={<span>Release to add</span>}
      label="Drop your receipts"
      {...props}
    />
  )
}

/** The zone holds the state itself, so a file is dragged over it as the browser reports one. */
function Dragging() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const zone = ref.current?.querySelector('[data-slot="file-dropzone"]')
    if (!zone || zone.hasAttribute('data-dragging')) return
    const files = new DataTransfer()
    files.items.add(new File([''], 'receipt.pdf', { type: 'application/pdf' }))
    zone.dispatchEvent(new DragEvent('dragenter', { bubbles: true, dataTransfer: files }))
  }, [])
  return (
    <div className="w-full" ref={ref}>
      <Zone />
    </div>
  )
}

/** The zone's focus is its input's. */
const FOCUS_INPUT: object = { 'data-figure-target': '' }

export const figures: ComponentFigures = {
  anatomy: <Zone label="Drop your receipts or choose files" />,
  base: <Zone />,
  stateLayout: 'pair',
  states: {
    busy: <Zone busy label="Adding 3 receipts" />,
    disabled: <Zone disabled />,
    dragging: <Dragging />,
    'focus-visible': <Zone inputProps={FOCUS_INPUT} />,
    invalid: <Zone description="Archive.zip is not a PDF or a photo" invalid />,
  },
}
