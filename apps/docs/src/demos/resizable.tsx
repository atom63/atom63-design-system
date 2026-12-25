import { Button, ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@atom63/ui-react'
import { FileText } from 'lucide-react'
import { useState } from 'react'

const NOTES = [
  { body: 'Pack light. The boat leaves at 6:40 and there is coffee on board.', title: 'Ferry' },
  { body: 'Ask Ines for the short lens, and charge both batteries tonight.', title: 'Camera' },
  { body: 'Bread, two lemons, and the good butter if they still have any.', title: 'Market' },
]

export default function ResizableDemo() {
  const [title, setTitle] = useState('Ferry')
  const note = NOTES.find(item => item.title === title)

  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-xl border border-border bg-background">
      <ResizablePanelGroup>
        <ResizablePanel defaultSize="36%" minSize="25%">
          <nav aria-label="Notes" className="grid grid-cols-1 gap-tight p-item">
            {NOTES.map(item => (
              <Button
                aria-current={item.title === title ? 'page' : undefined}
                className="justify-start"
                key={item.title}
                onClick={() => setTitle(item.title)}
                size="sm"
                tone={item.title === title ? undefined : 'muted'}
                variant={item.title === title ? 'secondary' : 'ghost'}
              >
                <FileText aria-hidden />
                {item.title}
              </Button>
            ))}
          </nav>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize the list" variant="grip" />
        <ResizablePanel minSize="40%">
          <article className="grid gap-item p-5">
            <h3 className="m-0 text-lg font-semibold">{note?.title}</h3>
            <p className="m-0 text-sm text-pretty text-muted-foreground">{note?.body}</p>
          </article>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
