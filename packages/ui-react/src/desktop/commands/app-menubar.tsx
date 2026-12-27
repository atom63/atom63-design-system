'use client'

import {
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '../../components/dropdown-menu'
import {
  Menubar,
  MenubarContent,
  MenubarMenu,
  type MenubarProps,
  MenubarTrigger,
} from '../../components/menubar'
import * as React from 'react'

import type { AppCommand, AppMenu, AppMenuItem } from './commands'
import { isCommandAvailable } from './commands'

function CommandItem({
  command,
  inset,
}: {
  command: AppCommand
  inset: boolean
}): React.ReactElement {
  const { checked, keys, label, run } = command
  const disabled = !isCommandAvailable(command)
  const content = (
    <>
      {label}
      {keys !== undefined && <DropdownMenuShortcut keys={keys} />}
    </>
  )
  return checked === undefined ? (
    <DropdownMenuItem disabled={disabled} inset={inset} onClick={run}>
      {content}
    </DropdownMenuItem>
  ) : (
    <DropdownMenuCheckboxItem
      checked={checked}
      closeOnClick
      disabled={disabled}
      onCheckedChange={() => run?.()}
    >
      {content}
    </DropdownMenuCheckboxItem>
  )
}

export interface AppMenuItemsProps {
  /** Commands, separators, and menus, which open beside their row. */
  items: readonly AppMenuItem[]
}

/**
 * The rows of a menu, for the content of a DropdownMenu. Pass the app's menus themselves to fold a
 * whole menu bar into one menu, as on a narrow screen.
 */
export function AppMenuItems({ items }: AppMenuItemsProps): React.ReactElement {
  // One row that can be checked gives the whole menu a column for the mark, so the names line up.
  const inset = items.some(
    item => item !== 'separator' && !('items' in item) && item.checked !== undefined
  )
  return (
    <>
      {items.map((item, index) => {
        // Separators have no name of their own; their place is what they are.
        if (item === 'separator') return <DropdownMenuSeparator key={`separator-${index}`} />
        if (!('items' in item)) return <CommandItem command={item} inset={inset} key={item.id} />
        return (
          <DropdownMenuSub key={item.id}>
            <DropdownMenuSubTrigger inset={inset}>{item.label}</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <AppMenuItems items={item.items} />
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )
      })}
    </>
  )
}

export interface AppMenubarProps extends Omit<MenubarProps, 'children'> {
  menus: readonly AppMenu[]
}

/**
 * An app's menus in a row, with no box of its own. It draws the shortcuts; `useAppShortcuts` with
 * the same menus answers them. In a window, use `WindowMenubar`.
 */
export function AppMenubar({
  menus,
  variant = 'ghost',
  ...props
}: AppMenubarProps): React.ReactElement {
  return (
    <Menubar variant={variant} {...props}>
      {menus.map(menu => (
        <MenubarMenu key={menu.id}>
          <MenubarTrigger>{menu.label}</MenubarTrigger>
          {/* A click in an open menu is not a click on the window the bar sits in. */}
          <MenubarContent onClick={event => event.stopPropagation()}>
            <AppMenuItems items={menu.items} />
          </MenubarContent>
        </MenubarMenu>
      ))}
    </Menubar>
  )
}
