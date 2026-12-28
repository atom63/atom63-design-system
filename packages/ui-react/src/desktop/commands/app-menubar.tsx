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
import { mergeProps } from '@base-ui/react/merge-props'
import * as React from 'react'

import { AccessKeysContext, AccessLabel, useAccessKeys } from './access-keys'
import type { AppCommand, AppMenu, AppMenuItem } from './commands'
import { isCommandAvailable } from './commands'
import { useMenuBarKeys } from './use-menu-bar-keys'

function CommandItem({
  letter,
  command,
  inset,
}: {
  letter: string | undefined
  command: AppCommand
  inset: boolean
}): React.ReactElement {
  const { checked, keys, label, run } = command
  const disabled = !isCommandAvailable(command)
  const { choose } = React.useContext(AccessKeysContext)
  const onChoose = (): void => {
    if (run) choose(run)
  }
  const content = (
    <>
      <AccessLabel letter={letter} label={label} />
      {keys !== undefined && <DropdownMenuShortcut keys={keys} />}
    </>
  )
  return checked === undefined ? (
    <DropdownMenuItem data-access-key={letter} disabled={disabled} inset={inset} onClick={onChoose}>
      {content}
    </DropdownMenuItem>
  ) : (
    <DropdownMenuCheckboxItem
      checked={checked}
      closeOnClick
      data-access-key={letter}
      disabled={disabled}
      onCheckedChange={onChoose}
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
  const accessKeys = useAccessKeys(items)
  return (
    <>
      {items.map((item, index) => {
        // Separators have no name of their own; their place is what they are.
        if (item === 'separator') return <DropdownMenuSeparator key={`separator-${index}`} />
        const accessKey = accessKeys.get(item.id)
        if (!('items' in item))
          return <CommandItem letter={accessKey} command={item} inset={inset} key={item.id} />
        return (
          <DropdownMenuSub key={item.id}>
            <DropdownMenuSubTrigger data-access-key={accessKey} inset={inset}>
              <AccessLabel letter={accessKey} label={item.label} />
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <AppMenuItems items={item.items} />
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )
      })}
    </>
  )
}

export interface AppMenubarProps extends Omit<MenubarProps, 'children' | 'orientation' | 'ref'> {
  menus: readonly AppMenu[]
  /**
   * Whether this is the bar of the app in front, the one the keyboard reaches from anywhere: Alt and
   * the menus' letters on Windows, Control+F2 on macOS. Set it on one bar at a time. @default true
   */
  active?: boolean
}

/**
 * An app's menus in a row, with no box of its own. It draws the shortcuts; `useAppShortcuts` with
 * the same menus answers them. In a window, use `WindowMenubar`.
 */
export function AppMenubar({
  active = true,
  menus,
  onBlur,
  onKeyDown,
  variant = 'ghost',
  ...props
}: AppMenubarProps): React.ReactElement {
  const {
    accessKeys,
    barProps,
    choose,
    enabled,
    finalFocus,
    menuProps,
    onMenuKeyDownCapture,
    shown,
  } = useMenuBarKeys(menus, active)
  const context = React.useMemo(() => ({ choose, enabled, shown }), [choose, enabled, shown])
  return (
    <AccessKeysContext.Provider value={context}>
      <Menubar variant={variant} {...mergeProps<'div'>(barProps, { onBlur, onKeyDown })} {...props}>
        {menus.map(menu => {
          const accessKey = accessKeys.get(menu.id)
          return (
            <MenubarMenu key={menu.id} {...menuProps(menu.id)}>
              <MenubarTrigger
                aria-keyshortcuts={accessKey && `Alt+${accessKey.toUpperCase()}`}
                aria-label={menu.title === undefined ? undefined : menu.label}
              >
                {menu.title ?? <AccessLabel letter={accessKey} label={menu.label} />}
              </MenubarTrigger>
              {/* A click in an open menu is not a click on the window the bar sits in. */}
              <MenubarContent
                finalFocus={finalFocus}
                onClick={event => event.stopPropagation()}
                onKeyDownCapture={onMenuKeyDownCapture}
              >
                <AppMenuItems items={menu.items} />
              </MenubarContent>
            </MenubarMenu>
          )
        })}
      </Menubar>
    </AccessKeysContext.Provider>
  )
}
