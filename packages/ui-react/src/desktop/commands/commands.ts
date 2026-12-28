import type { ShortcutKeys } from '@atom63/ui-foundation'
import type { ReactNode } from 'react'

/** One thing an app can do. Its menu item, its shortcut and its row in a command palette all come from this. */
export interface AppCommand {
  id: string
  label: string
  /**
   * The letter or digit that runs it in an open menu, on a system with access keys. Without one the
   * menu picks a letter of the label; a label with no Latin letters has one only when you set it.
   */
  accessKey?: string
  /** `Mod+S`, or a command of `platformCommands` whose keys differ by system. */
  keys?: ShortcutKeys
  /** Does it. Without it the command is drawn as unavailable, and its keys are left to the browser. */
  run?: () => void
  /** Not now, such as Back with no history: drawn as unavailable, and its keys do nothing. */
  disabled?: boolean
  /** Set on a command that turns something on or off. */
  checked?: boolean
}

/** A menu, or a menu inside one. */
export interface AppMenu {
  id: string
  /** Its name: what the bar shows, unless it has a `title`, and what a screen reader says either way. */
  label: string
  /**
   * What the bar draws in place of the label, such as a logo or the app's name in bold. Inside another
   * menu, as when the bar folds into one, the row shows the label.
   */
  title?: ReactNode
  /** The letter that opens it, with Alt from the bar, on a system with access keys. As in `AppCommand`. */
  accessKey?: string
  items: readonly AppMenuItem[]
}

export type AppMenuItem = AppCommand | AppMenu | 'separator'

/** A command and the names of the menus it is in, from the outside in. */
export interface ListedAppCommand extends AppCommand {
  path: readonly string[]
}

/** Every command of the menus in reading order, for a command palette or a search. Filter it by `isCommandAvailable`. */
export function listAppCommands(menus: readonly AppMenu[]): ListedAppCommand[] {
  const list = (menu: AppMenu, parents: readonly string[]): ListedAppCommand[] => {
    const path = [...parents, menu.label]
    return menu.items.flatMap(item => {
      if (item === 'separator') return []
      return 'items' in item ? list(item, path) : [{ ...item, path }]
    })
  }
  return menus.flatMap(menu => list(menu, []))
}

/** Whether a person can run the command now. */
export function isCommandAvailable(command: AppCommand): boolean {
  return command.run !== undefined && !command.disabled
}
