/** The keyboard in front of the person: Apple's has Command and Option, a PC's Ctrl and Alt. */
export type KeyboardKind = 'apple' | 'pc'

export type Modifier = 'Ctrl' | 'Alt' | 'Shift' | 'Meta'

export interface KeyLabel {
  readonly label: string
  readonly name: string
}

export interface ShortcutConvention {
  readonly mod: Modifier
  readonly separator: string
  readonly modifierOrder: readonly Modifier[]
  readonly modifiers: Readonly<Record<Modifier, KeyLabel>>
  readonly keys: Readonly<Record<string, KeyLabel>>
}

export type WindowAction = 'close' | 'minimize' | 'maximize'

export interface WindowConvention {
  readonly controls: {
    /** The end of the title bar the controls sit at. */
    readonly side: 'start' | 'end'
    /** The controls from the start of their group to its end. */
    readonly order: readonly WindowAction[]
    /** `traffic`: round lights whose signs show under the pointer. `caption`: signs in cells as tall as the bar. */
    readonly style: 'traffic' | 'caption'
  }
  readonly title: 'center' | 'start'
  /** Whether a sidebar runs the height of the window, with the controls over it. */
  readonly sidebar: 'full-height' | 'under-title-bar'
  /** Whether the secondary click on the title bar opens the window's own menu. */
  readonly titleBarMenu: boolean
  readonly labels: Readonly<Record<WindowAction | 'restore', string>>
}

/** How one value of the `os` axis behaves (packages/design/policies/platforms.json). */
export interface PlatformConvention {
  readonly dialog: {
    /** `action-last`: Cancel, then the main action. `action-first`: the main action leads. */
    readonly actionOrder: 'action-last' | 'action-first'
  }
  readonly window: WindowConvention
  readonly menuBar: {
    /** `screen`: one bar at the top of the screen, for the app in front. `window`: a bar in each window. */
    readonly place: 'screen' | 'window'
    /** Whether menus and their rows answer a letter: Alt and the letter in the bar, the letter alone in a menu. */
    readonly accessKeys: boolean
    /** The shortcut that moves the focus to the bar. */
    readonly focusKey: string
  }
  readonly list: {
    /**
     * `selected`: the focus sits on the selection. `apart`: Ctrl and an arrow move the focus alone,
     * and Space selects the item it is on.
     */
    readonly focus: 'selected' | 'apart'
    /** Shift and a click among icons in rows: one item more, or everything from the first item. */
    readonly shiftClickInGrid: 'add' | 'range'
    /** Home, End, Page Up and Page Down: they move the view alone, or go to an item as the arrows do. */
    readonly pageKeys: 'scroll' | 'move'
  }
  readonly shortcut: ShortcutConvention
}
