import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Split({ disabled }: { disabled?: boolean }) {
  return (
    <div className="h-24 w-full overflow-hidden rounded-lg border border-border text-sm">
      <ResizablePanelGroup disabled={disabled}>
        <ResizablePanel defaultSize="40%">
          <p className="m-0 p-item">Notes</p>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize the notes" disabled={disabled} variant="grip" />
        <ResizablePanel>
          <p className="m-0 p-item">Ferry</p>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}

export const figures: ComponentFigures = {
  base: <Split />,
  parts: {
    panel: '[data-slot="resizable-panel"]',
    // The binding's root is the handle.
    root: '[data-slot="resizable-panel-group"]',
  },
  states: {
    disabled: <Split disabled />,
    // The library marks a drag itself, and only while a pointer holds the handle.
    dragging: null,
  },
}
