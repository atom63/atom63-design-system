import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@atom63/ui-react'
import type { ReactNode } from 'react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'

const HIGHLIGHTED = { 'data-highlighted': '' }

/** The bar, with its first menu open when it is given items. */
function Bar({ children, title = 'File' }: { children?: ReactNode; title?: string }) {
  return (
    <Menubar modal={false}>
      <MenubarMenu open={children !== undefined}>
        <MenubarTrigger>{title}</MenubarTrigger>
        <MenubarContent collisionAvoidance={{ side: 'none' }}>{children}</MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Window</MenubarTrigger>
      </MenubarMenu>
    </Menubar>
  )
}

function OpenBar({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <OpenStage height={160}>
      <div className="grid h-40 w-full max-w-56 grid-cols-1 content-start">
        <Bar title={title}>{children}</Bar>
      </div>
    </OpenStage>
  )
}

function FileMenu({ state }: { state?: 'disabled' | 'highlighted' }) {
  return (
    <OpenBar>
      <MenubarItem {...(state === 'highlighted' ? HIGHLIGHTED : null)}>
        New poster<MenubarShortcut>⌘N</MenubarShortcut>
      </MenubarItem>
      <MenubarItem>
        Open…<MenubarShortcut>⌘O</MenubarShortcut>
      </MenubarItem>
      <MenubarItem disabled={state === 'disabled'}>Revert to saved</MenubarItem>
    </OpenBar>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <OpenStage height={400}>
      <div className="grid h-100 w-full max-w-88 grid-cols-1 content-start">
        <Bar title="View">
          <MenubarGroup>
            <MenubarLabel>Canvas</MenubarLabel>
            <MenubarItem>
              Zoom in<MenubarShortcut>⌘+</MenubarShortcut>
            </MenubarItem>
            <MenubarSub open>
              <MenubarSubTrigger>Go to page</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>Front</MenubarItem>
                <MenubarItem>Back</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
          </MenubarGroup>
          <MenubarSeparator />
          <MenubarCheckboxItem checked>Show grid</MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarRadioGroup value="light">
            <MenubarRadioItem value="light">Light canvas</MenubarRadioItem>
            <MenubarRadioItem value="dark">Dark canvas</MenubarRadioItem>
          </MenubarRadioGroup>
        </Bar>
      </div>
    </OpenStage>
  ),
  base: <Bar />,
  open: { height: 320, props: { defaultOpen: true } },
  parts: { menu: null, portal: null, sub: null },
  stateLayout: 'pair',
  states: {
    disabled: <FileMenu state="disabled" />,
    highlighted: <FileMenu state="highlighted" />,
    open: <FileMenu />,
    selected: (
      <OpenBar title="View">
        <MenubarCheckboxItem checked>Show grid</MenubarCheckboxItem>
        <MenubarCheckboxItem checked={false}>Show rulers</MenubarCheckboxItem>
      </OpenBar>
    ),
  },
}
