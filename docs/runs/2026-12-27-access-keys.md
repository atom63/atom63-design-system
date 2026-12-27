# The menu bar from the keyboard, and the order in InformDialog (2026-12-27)

Closes two open items of [macOS and Windows habits](./2026-12-27-macos-windows-habits.md). YZ made no new decision here:
it is the agent's recommended next step, under YZ's standing word to go on with those.

## Outcome

- **Access keys on Windows** (`AppMenubar`, `WindowMenubar`): Alt or F10 to the bar and back, Alt and a letter to open a
  menu, the letter alone to run a row, underlines from the press of Alt. Letters are picked from the labels
  (`accessKey` overrides), and a label without Latin letters draws its own after it: 文件(F).
- **Control+F2 on macOS** goes to the bar. Both are data in `platforms.json` (`menuBar.accessKeys`, `menuBar.focusKey`).
- **`InformDialog`** puts its primary action first on Windows and last on macOS, and starts the focus on it on both.
  Without `os` it keeps the order written.
- **Drawer stays as it is.** Its footer stacks the actions, and a stack leads with the main action on both systems.

## Gotchas

- Base UI's `finalFocus` as a function always moves the focus, also when an arrow goes on to the next menu, and that
  pulled the focus back into the first one. It is set only while a menu closes for good.
- A controlled menu bar needs one piece of state for "which menu is open"; the next menu opens before the last one closes.
- Base UI focuses the row again after its `onClick`, so a command that moves the focus lost it, and a dialog it opened
  returned to the menu's title. A command chosen from the keyboard now runs after the menu closed and the focus is back.
- Going into a submenu in the moment its menu opens closed both: Base UI reports a close for `trigger-focus` while the
  focus is still on its way. The bar ignores that reason; another title opening replaces the menu anyway.
- A key held down repeats: the press that opened a menu must not also run the row with the same letter.
- A row of a menu is a flex box with a gap: a label split around its underlined letter must stay in one element.

## Open

- Tested with real key events in Chromium on Linux only. Whether Chrome, Edge and Firefox on a real Windows PC leave Alt
  and F10 to the page was not checked, nor Option on a Mac with the Windows system.
- Two bars that are both `active` on a Mac with the Windows system both answer Option.
- An open Popover stays open when Alt goes to the bar.
- The buttons of a dialog have no letters; Microsoft gives none to OK and Cancel, but some to the others.
