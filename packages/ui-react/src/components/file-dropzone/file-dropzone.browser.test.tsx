// What a form submits after a drop. jsdom has no DataTransfer, so this runs in a browser.
import { render } from '@testing-library/react'

import { FileDropzone } from './file-dropzone'

const photo = new File(['a'], 'photo.png', { type: 'image/png' })
const second = new File(['b'], 'second.png', { type: 'image/png' })
const notes = new File(['c'], 'notes.txt', { type: 'text/plain' })

function drop(zone: Element, files: File[]) {
  const dataTransfer = new DataTransfer()
  for (const file of files) dataTransfer.items.add(file)
  zone.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer }))
}

it('a form submits the files dropped on a named zone', () => {
  const seen: string[][] = []
  const inputRef = { current: null as HTMLInputElement | null }
  const { container } = render(
    <form>
      <FileDropzone
        accept="image/*"
        inputProps={{ ref: inputRef }}
        label="Add photos"
        multiple
        name="photos"
        onFilesChange={() => seen.push(submitted())}
      />
    </form>
  )
  const form = container.querySelector('form') as HTMLFormElement
  const submitted = () =>
    new FormData(form).getAll('photos').map(entry => (entry instanceof File ? entry.name : entry))
  const zone = container.querySelector('[data-slot="file-dropzone"]') as Element

  drop(zone, [photo, notes, second])
  expect(submitted()).toEqual(['photo.png', 'second.png'])
  // They are there by the time the caller hears of them, so it can submit at once.
  expect(seen).toEqual([['photo.png', 'second.png']])
  expect(inputRef.current?.files).toHaveLength(2)

  // A drop with nothing to take leaves the input as it was.
  drop(zone, [notes])
  expect(submitted()).toEqual(['photo.png', 'second.png'])
})
