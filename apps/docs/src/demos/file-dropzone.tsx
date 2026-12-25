import {
  FileDropzone,
  Item,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemMeta,
  ItemTitle,
} from '@atom63/ui-react'
import { FileText } from 'lucide-react'
import { useState } from 'react'

export default function FileDropzoneDemo() {
  const [receipts, setReceipts] = useState([{ name: 'Flight to Lisbon.pdf', size: 214_000 }])

  return (
    <div className="grid w-full max-w-md grid-cols-1 gap-group">
      <FileDropzone
        accept=".pdf,image/*"
        description="PDF or photo, up to 10 MB each"
        draggingLabel="Release to add"
        label="Drop your receipts or choose files"
        multiple
        onFilesChange={files => setReceipts(current => [...current, ...files])}
      />
      <ItemGroup aria-label="Receipts">
        {receipts.map(({ name, size }, index) => (
          <Item key={`${name}-${index}`} size="xs">
            <ItemMedia variant="icon">
              <FileText aria-hidden />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{name}</ItemTitle>
            </ItemContent>
            <ItemMeta>{Math.ceil(size / 1000)} KB</ItemMeta>
          </Item>
        ))}
      </ItemGroup>
    </div>
  )
}
