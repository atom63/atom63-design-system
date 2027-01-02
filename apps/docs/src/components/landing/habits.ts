import {
  platformCommands,
  platformConventions,
  resolveShortcut,
  type ShortcutKeys,
} from '@atom63/ui-foundation'
import type { OsSystem } from '@atom63/ui-react/theme'

/** A key as a keyboard prints it, and its spoken name. */
export type KeyLabel = NonNullable<ReturnType<typeof resolveShortcut>>['keys'][number]

export const HABITS: readonly { id: OsSystem; name: string }[] = [
  { id: 'macos', name: 'Mac' },
  { id: 'windows', name: 'Windows' },
]

type Conventions = (typeof platformConventions)[OsSystem]

/** Each habit in words, read from the conventions the components follow, so the page cannot claim another. */
const WORDS: readonly (readonly [string, (platform: Conventions) => string])[] = [
  ['Close button', ({ window: { controls } }) => ({ end: 'Right', start: 'Left' })[controls.side]],
  ['Window title', ({ window }) => ({ center: 'Centered', start: 'On the left' })[window.title]],
  [
    'App menus',
    ({ menuBar }) => ({ screen: 'Top of the screen', window: 'Inside the window' })[menuBar.place],
  ],
  [
    'Dialog buttons',
    ({ dialog }) =>
      ({ 'action-first': 'Save comes first', 'action-last': 'Save comes last' })[
        dialog.actionOrder
      ],
  ],
  [
    'Shift-click in a grid',
    ({ list }) => ({ add: 'Adds one item', range: 'Selects the range' })[list.shiftClickInGrid],
  ],
  [
    'Page Up, Page Down',
    ({ list }) => ({ move: 'Move the selection', scroll: 'Scroll the list' })[list.pageKeys],
  ],
]

const KEYS: readonly (readonly [string, ShortcutKeys])[] = [
  ['Redo', platformCommands.redo],
  ['Rename', platformCommands.rename],
  ['Delete', platformCommands.delete],
  ['Properties', platformCommands.properties],
]

/** A system's keys as its own keyboard prints them, whatever keyboard the visitor has. */
function keysOf(keys: ShortcutKeys, os: OsSystem): readonly KeyLabel[] {
  return resolveShortcut(keys, { keyboard: os === 'macos' ? 'apple' : 'pc', os })?.keys ?? []
}

export interface HabitRow {
  name: string
  on: Record<OsSystem, string | readonly KeyLabel[]>
}

export const HABIT_ROWS: readonly HabitRow[] = [
  ...WORDS.map(([name, read]) => ({
    name,
    on: {
      macos: read(platformConventions.macos),
      windows: read(platformConventions.windows),
    },
  })),
  ...KEYS.map(([name, keys]) => ({
    name,
    on: { macos: keysOf(keys, 'macos'), windows: keysOf(keys, 'windows') },
  })),
]

/** The line under the switch on the first screen. */
export const HABIT_NOTES: Record<OsSystem, string> = {
  macos: 'Close left, Save last.',
  windows: 'Close right, Save first.',
}
