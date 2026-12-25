import {
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  DropdownMenu,
  DropdownMenuTrigger,
} from '@atom63/ui-react'
import type { ReactNode } from 'react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'
import ContextMenuDemo from './context-menu'

const HIGHLIGHTED = { 'data-highlighted': '' }

/**
 * The area that was pressed, with the menu at the point of the press. A context menu's own root
 * hides the page from assistive technology while it is open; the menu's root holds the same panel
 * open and leaves the page in reach.
 */
function OpenMenu({ children, height = 176 }: { children: ReactNode; height?: number }) {
  return (
    <OpenStage height={height}>
      <div
        className="relative w-full rounded-lg bg-muted"
        data-slot="context-menu-trigger"
        style={{ blockSize: height }}
      >
        <DropdownMenu modal={false} open>
          <DropdownMenuTrigger
            nativeButton={false}
            render={<span className="absolute start-6 top-4 block size-px" />}
          />
          <ContextMenuContent align="start" side="bottom">
            {children}
          </ContextMenuContent>
        </DropdownMenu>
      </div>
    </OpenStage>
  )
}

function Actions({ state }: { state?: 'destructive' | 'disabled' | 'highlighted' }) {
  return (
    <OpenMenu>
      <ContextMenuItem {...(state === 'highlighted' ? HIGHLIGHTED : null)}>
        Copy photo
      </ContextMenuItem>
      <ContextMenuItem disabled={state === 'disabled'}>Edit</ContextMenuItem>
      {state === 'destructive' ? (
        <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
      ) : (
        <ContextMenuItem>Share</ContextMenuItem>
      )}
    </OpenMenu>
  )
}

function Info({ on }: { on: boolean }) {
  return (
    <OpenMenu>
      <ContextMenuCheckboxItem checked={on}>Show location</ContextMenuCheckboxItem>
      <ContextMenuCheckboxItem checked={false}>Show date</ContextMenuCheckboxItem>
    </OpenMenu>
  )
}

function MoveTo() {
  return (
    <ContextMenuSub open>
      <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
      <ContextMenuSubContent>
        <ContextMenuItem>Summer</ContextMenuItem>
        <ContextMenuItem>Family</ContextMenuItem>
      </ContextMenuSubContent>
    </ContextMenuSub>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <OpenMenu height={336}>
      <ContextMenuLabel>Hills at dusk</ContextMenuLabel>
      <ContextMenuItem>
        Copy photo
        <ContextMenuShortcut>⌘C</ContextMenuShortcut>
      </ContextMenuItem>
      <MoveTo />
      <ContextMenuSeparator />
      <ContextMenuCheckboxItem checked>Show location</ContextMenuCheckboxItem>
      <ContextMenuSeparator />
      <ContextMenuRadioGroup value="fit">
        <ContextMenuRadioItem value="fit">Fit to window</ContextMenuRadioItem>
        <ContextMenuRadioItem value="actual">Actual size</ContextMenuRadioItem>
      </ContextMenuRadioGroup>
    </OpenMenu>
  ),
  base: <ContextMenuDemo />,
  parts: { portal: null, root: null },
  stateLayout: 'pair',
  states: {
    checked: <Info on />,
    closed: <div className="h-44 w-full rounded-lg bg-muted" />,
    destructive: <Actions state="destructive" />,
    disabled: <Actions state="disabled" />,
    highlighted: <Actions state="highlighted" />,
    open: <Actions />,
    'submenu-open': (
      <OpenMenu>
        <ContextMenuItem>Copy photo</ContextMenuItem>
        <MoveTo />
      </OpenMenu>
    ),
    unchecked: <Info on={false} />,
  },
}
