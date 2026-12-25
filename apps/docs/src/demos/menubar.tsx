import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from '@atom63/ui-react'
import type { ComponentProps } from 'react'

function Poster() {
  return (
    <svg aria-label="Jazz in the park" className="h-48" role="img" viewBox="0 0 120 160">
      <rect className="fill-category-amber-subtle" height="160" rx="3" width="120" />
      <circle className="fill-category-orange" cx="60" cy="62" r="34" />
      <path className="fill-category-rose" d="M26 62 a34 34 0 0 0 68 0Z" />
      <rect className="fill-category-rose" height="5" rx="2.5" width="68" x="26" y="118" />
      <rect className="fill-category-orange" height="5" rx="2.5" width="44" x="26" y="130" />
    </svg>
  )
}

export default function MenubarDemo(props: ComponentProps<typeof MenubarMenu>) {
  return (
    <div className="grid w-full max-w-lg grid-cols-1 gap-item rounded-xl bg-card p-2">
      <div>
        <Menubar modal={false}>
          <MenubarMenu {...props}>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>
                New poster<MenubarShortcut>⌘N</MenubarShortcut>
              </MenubarItem>
              <MenubarItem>
                Open…<MenubarShortcut>⌘O</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem>
                Export as PDF<MenubarShortcut>⌘E</MenubarShortcut>
              </MenubarItem>
              <MenubarItem disabled>Revert to saved</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Edit</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>
                Undo<MenubarShortcut>⌘Z</MenubarShortcut>
              </MenubarItem>
              <MenubarItem>
                Redo<MenubarShortcut>⇧⌘Z</MenubarShortcut>
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>View</MenubarTrigger>
            <MenubarContent>
              <MenubarCheckboxItem defaultChecked>Show grid</MenubarCheckboxItem>
              <MenubarCheckboxItem>Show rulers</MenubarCheckboxItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      </div>
      <div className="grid h-60 place-items-center rounded-lg bg-muted">
        <Poster />
      </div>
    </div>
  )
}
