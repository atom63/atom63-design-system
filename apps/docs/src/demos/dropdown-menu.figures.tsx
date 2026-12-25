import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@atom63/ui-react'
import { Copy, Pencil, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'

const HIGHLIGHTED = { 'data-highlighted': '' }

const trigger = <DropdownMenuTrigger render={<Button variant="outline">Project</Button>} />

/** The menu open under its trigger, which stands at the stage's top to leave the menu room. */
function OpenMenu({ children }: { children: ReactNode }) {
  return (
    <OpenStage height={160}>
      <div className="grid h-40 content-start">
        <DropdownMenu modal={false} open>
          {trigger}
          <DropdownMenuContent collisionAvoidance={{ side: 'none' }}>
            {children}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </OpenStage>
  )
}

function Actions({ state }: { state?: 'destructive' | 'disabled' | 'highlighted' }) {
  return (
    <OpenMenu>
      <DropdownMenuItem {...(state === 'highlighted' ? HIGHLIGHTED : null)}>
        <Pencil aria-hidden />
        Rename
      </DropdownMenuItem>
      <DropdownMenuItem disabled={state === 'disabled'}>
        <Copy aria-hidden />
        Duplicate
      </DropdownMenuItem>
      {state === 'destructive' ? (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <Trash2 aria-hidden />
            Delete
          </DropdownMenuItem>
        </>
      ) : null}
    </OpenMenu>
  )
}

function View({ grid }: { grid: boolean }) {
  return (
    <OpenMenu>
      <DropdownMenuCheckboxItem checked={grid}>Show grid</DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem checked={false}>Show rulers</DropdownMenuCheckboxItem>
    </OpenMenu>
  )
}

const anatomy = (
  <OpenStage height={416}>
    <div className="grid h-104 w-full max-w-88 content-start justify-items-start">
      <DropdownMenu modal={false} open>
        {trigger}
        <DropdownMenuContent collisionAvoidance={{ side: 'none' }}>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Spring campaign</DropdownMenuLabel>
            <DropdownMenuItem>
              <Pencil aria-hidden />
              Rename
              <DropdownMenuShortcut>⌘R</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSub open>
              <DropdownMenuSubTrigger>
                <Copy aria-hidden />
                Copy to
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem>Drafts</DropdownMenuItem>
                <DropdownMenuItem>Client work</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem checked>Show grid</DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup value="board">
            <DropdownMenuRadioItem value="board">Board</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="list">List</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </OpenStage>
)

export const figures: ComponentFigures = {
  anatomy,
  base: <DropdownMenu>{trigger}</DropdownMenu>,
  parts: {
    glyph: '.a63-Menu-item svg',
    portal: null,
    root: null,
    sub: null,
    'sub-icon': '.a63-Menu-sub-icon',
    trigger: 'button[aria-haspopup="menu"]',
  },
  stateLayout: 'pair',
  states: {
    checked: <View grid />,
    destructive: <Actions state="destructive" />,
    disabled: <Actions state="disabled" />,
    highlighted: <Actions state="highlighted" />,
    open: <Actions />,
    'submenu-open': (
      <OpenStage height={160}>
        <div className="grid h-40 w-full max-w-72 content-start justify-items-start">
          <DropdownMenu modal={false} open>
            {trigger}
            <DropdownMenuContent collisionAvoidance={{ side: 'none' }}>
              <DropdownMenuItem>Rename</DropdownMenuItem>
              <DropdownMenuSub open>
                <DropdownMenuSubTrigger>Copy to</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem>Drafts</DropdownMenuItem>
                  <DropdownMenuItem>Client work</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </OpenStage>
    ),
    unchecked: <View grid={false} />,
  },
}
