import type { OsSystem } from '../environment'
import { platformConventions, reservedShortcuts } from './platforms.generated'

/** The keyboard in front of the person: Apple's has Command and Option, a PC's Ctrl and Alt. */
export type KeyboardKind = 'apple' | 'pc'

/**
 * A shortcut: modifiers (`Mod`, `Ctrl`, `Alt`, `Shift`, `Meta`) and one `KeyboardEvent.key`, joined
 * with `+`, as in `Mod+K` or `Alt+ArrowUp`. `Mod` is Command on macOS and Ctrl on Windows. A command
 * whose keys differ by system takes one per system; null where the system has none.
 */
export type ShortcutKeys = string | Readonly<Record<OsSystem, string | null>>

type Modifier = 'Ctrl' | 'Alt' | 'Shift' | 'Meta'

interface KeyLabel {
  readonly label: string
  readonly name: string
}

interface ShortcutConvention {
  readonly mod: Modifier
  readonly separator: string
  readonly modifierOrder: readonly Modifier[]
  readonly modifiers: Readonly<Record<Modifier, KeyLabel>>
  readonly keys: Readonly<Record<string, KeyLabel>>
}

/** The parts of a DOM or React keyboard event a shortcut is matched on. */
export interface ShortcutEvent {
  altKey: boolean
  code: string
  ctrlKey: boolean
  key: string
  metaKey: boolean
  shiftKey: boolean
  getModifierState?: (key: string) => boolean
}

export interface ResolvedShortcut {
  /** Each key in the order the system writes them: what is drawn and what is read aloud. */
  keys: readonly KeyLabel[]
  /** The shortcut as text: `⌘K` or `Ctrl+K`. */
  label: string
  /** The shortcut in words: `Command K`. */
  name: string
  /** The browser or the system takes this shortcut, so a web page never receives it. */
  reserved: boolean
  matches: (event: ShortcutEvent) => boolean
}

const MODIFIERS: readonly string[] = ['Mod', 'Ctrl', 'Alt', 'Shift', 'Meta']

function parse(shortcut: string, mod: Modifier): { key: string; modifiers: Set<Modifier> } {
  const parts = shortcut.split('+')
  const key = parts.pop()
  const unknown = parts.find(part => !MODIFIERS.includes(part))
  if (!key || unknown !== undefined)
    throw new Error(`"${shortcut}" is not a shortcut: write it as Mod+K or Alt+ArrowUp.`)
  return {
    key,
    modifiers: new Set(parts.map(part => (part === 'Mod' ? mod : (part as Modifier)))),
  }
}

const same = (a: Set<Modifier>, b: Set<Modifier>): boolean =>
  a.size === b.size && [...a].every(modifier => b.has(modifier))

function matchesKey(key: string, event: ShortcutEvent): boolean {
  const pressed = event.key === ' ' ? 'Space' : event.key
  if (pressed.toLowerCase() === key.toLowerCase()) return true
  // Option types another character, a non-Latin layout has no Latin letters and Shift turns a
  // digit into its symbol, so letters and digits fall back to the key's place.
  if (/^[a-z]$/i.test(key))
    return !/^[\x20-\x7e]$/.test(pressed) && event.code === `Key${key.toUpperCase()}`
  return /^\d$/.test(key) && (event.shiftKey || event.altKey) && event.code === `Digit${key}`
}

/**
 * A shortcut as the chosen system writes and answers it, or null when that system has none. Without
 * `os` it follows the keyboard. A PC keyboard has no Command key, so macOS shortcuts are written and
 * answered with Ctrl there.
 */
export function resolveShortcut(
  shortcut: ShortcutKeys,
  { keyboard, os }: { keyboard: KeyboardKind; os?: OsSystem }
): ResolvedShortcut | null {
  const native: OsSystem = keyboard === 'apple' ? 'macos' : 'windows'
  const system = os ?? native
  const written = typeof shortcut === 'string' ? shortcut : shortcut[system]
  if (written === null) return null

  const convention = (id: OsSystem): ShortcutConvention => platformConventions[id].shortcut
  // Command and Option are only on Apple's keyboards; Ctrl and Alt are on every one.
  const style = convention(keyboard === 'apple' ? system : native)
  const { key, modifiers } = parse(written, style.mod)

  const keys: KeyLabel[] = [
    ...style.modifierOrder.filter(id => modifiers.has(id)).map(id => style.modifiers[id]),
    style.keys[key] ?? { label: key, name: key },
  ]
  return {
    keys,
    label: keys.map(({ label }) => label).join(style.separator),
    name: keys.map(({ name }) => name).join(' '),
    reserved: reservedShortcuts[keyboard].some(taken => {
      const other = parse(taken, style.mod)
      return other.key.toLowerCase() === key.toLowerCase() && same(other.modifiers, modifiers)
    }),
    matches: event => {
      // AltGr types a character; Windows reports it as Ctrl+Alt.
      if (event.getModifierState?.('AltGraph')) return false
      // A symbol is written as typed (`?`), so the Shift that types it does not count.
      const symbol = /^[^a-z0-9]$/i.test(key)
      return (
        event.ctrlKey === modifiers.has('Ctrl') &&
        event.altKey === modifiers.has('Alt') &&
        event.metaKey === modifiers.has('Meta') &&
        (event.shiftKey === modifiers.has('Shift') || (symbol && event.shiftKey)) &&
        matchesKey(key, event)
      )
    },
  }
}
