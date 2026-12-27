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

/** How one value of the `os` axis behaves (packages/design/policies/platforms.json). */
export interface PlatformConvention {
  readonly dialog: {
    /** `action-last`: Cancel, then the main action. `action-first`: the main action leads. */
    readonly actionOrder: 'action-last' | 'action-first'
  }
  readonly shortcut: ShortcutConvention
}
