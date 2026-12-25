import {
  Button,
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  PortalContainerProvider,
} from '@atom63/ui-react'
import { useState } from 'react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'

/** A window that clips what is inside it, so where the popup mounts is where it is cut. */
function AppWindow({ container }: { container: 'none' | 'pending' | 'window' }) {
  const [node, setNode] = useState<HTMLDivElement | null>(null)
  const popover = (
    <Popover open>
      <PopoverTrigger
        render={
          <Button size="sm" variant="outline">
            Share
          </Button>
        }
      />
      <PopoverContent initialFocus={false}>
        <PopoverTitle>Anyone with the link can view</PopoverTitle>
      </PopoverContent>
    </Popover>
  )
  return (
    <div
      className="relative isolate h-32 w-40 overflow-hidden rounded-lg border border-border p-item"
      ref={setNode}
    >
      {container === 'none' ? (
        popover
      ) : (
        <PortalContainerProvider container={container === 'window' ? node : null}>
          {popover}
        </PortalContainerProvider>
      )}
    </div>
  )
}

function Stage({ container }: { container: 'none' | 'pending' | 'window' }) {
  return (
    <OpenStage height={176}>
      <AppWindow container={container} />
    </OpenStage>
  )
}

export const figures: ComponentFigures = {
  base: <Stage container="none" />,
  open: { height: 288, props: { defaultOpen: true } },
  // The provider has no box of its own: the pin is on the window it hands down.
  parts: { root: '.docs-open-stage > .isolate' },
  states: {
    pending: <Stage container="pending" />,
    resolved: <Stage container="window" />,
  },
}
