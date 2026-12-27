# List selection and the other apps' menus, step 4 (2026-12-27)

Follows [steps 1 to 3](./2026-12-27-macos-windows-habits.md). The order is the agent's recommendation in the plan YZ
approved as the first tier; YZ made no new decision here.

## Outcome

- **`useListSelection`** (`@atom63/ui-react/desktop`): several items of a list or a grid selected with the pointer and
  the keyboard. It draws nothing. The one habit that differs is data, `list.focus` in
  `packages/design/policies/platforms.json`: on macOS the focus sits on the selection, on Windows it can leave it.
- **⌘ on a Mac with the Windows system**: a `Mod` shortcut is written Ctrl and answers both keys. An explicit `Ctrl+`
  stays Ctrl.
- **Menus**: a command that can be checked gives every row of its menu the mark's column, so the names line up.
- **atom63-vite #717**: ten more OS63 apps define their commands. It needs no new beta.

## Gotchas

- Whether ⌘ or Ctrl adds to a selection follows the keyboard, not the system: on a Mac, Ctrl and a click are the
  secondary click.
- Pressing one of several selected items must not drop the others until the click, or they cannot be dragged.
- A key a page-wide shortcut took still reaches other page-wide listeners. In OS63 a zoom ran twice and the lock screen
  did not open until the shortcuts stopped the event, and waited while the screen is locked.

## Open

- OS63's Finder still has its own selection code. It moves to the hook with the next beta, which needs YZ's yes.
- Dragging a box around items, and Page Up and Page Down.
- In Finder, Home and End may only scroll; here they select the first and the last item on both systems. Not checked
  against a Mac.
- Touch was not checked.
