# List selection and the other apps' menus, step 4 (2026-12-27)

Follows [steps 1 to 3](./2026-12-27-macos-windows-habits.md). The order is the agent's recommendation in the plan YZ
approved as the first tier; YZ made no new decision here.

## Outcome

- **`useListSelection`** (`@atom63/ui-react/desktop`): several items of a list or a grid selected with the pointer and
  the keyboard. It draws nothing. The two habits that differ are data, `list` in
  `packages/design/policies/platforms.json`: on macOS the focus sits on the selection and Shift and a click among icons
  adds one item; on Windows the focus can leave the selection and Shift takes the range.
- **⌘ on a Mac with the Windows system**: a `Mod` shortcut is written Ctrl and answers both keys. An explicit `Ctrl+`
  stays Ctrl.
- **Menus**: a command that can be checked gives every row of its menu the mark's column, so the names line up.
- **atom63-vite #717**: ten more OS63 apps define their commands. It needs no new beta.
- **The beta** (#1062, on YZ's yes by card, 2026-12-27): ui-react beta.68, styles beta.52, ui-foundation beta.46, mdx
  beta.56, design beta.15, cli beta.43, create beta.35. It also carries #1063, #1066 and #1067. The full CI took 15
  minutes with nothing to fix, and the packages were on npm within 10 minutes of the merge.
- **The apps on it**: atom63-vite #718 (with OS63's Finder on the hook), atom63/tools #66, atom63-creative #467 and
  harness #157. The last three needed no source change. atom63-learn is paused.

## Gotchas

- Whether ⌘ or Ctrl adds to a selection follows the keyboard, not the system: on a Mac, Ctrl and a click are the
  secondary click.
- Pressing one of several selected items must not drop the others until the click, or they cannot be dragged.
- React sends a list the events of a menu opened from one of its items, though it is drawn elsewhere: choosing a menu item
  counted as a press on blank space and cleared the selection. A handler for "outside the items" checks the DOM.
- Apple's guide gives Shift and a click as the range in any view; people report that Finder's icon view adds one item. The
  data follows the reports (linked in its sources). Not checked on a Mac.
- A key a page-wide shortcut took still reaches other page-wide listeners. In OS63 a zoom ran twice and the lock screen
  did not open until the shortcuts stopped the event, and waited while the screen is locked.
- A window that comes to the front does not take the DOM focus. After a file is opened the focus stays on its icon, and
  the list behind kept answering the keys. An app in windows wraps `listProps.onKeyDown` and checks that its window is in
  front; a review found this after OS63's own checks had passed.
- `min-height: 100%` inside a `ScrollArea` does nothing, because its content element has no height. A list that must fill
  the pane needs the viewport to be a flex column whose child grows.

## Open

- The hook could take whether its window is in front, so that each app does not have to.
- With the Windows system, Ctrl and an arrow move the focus in a list, so in OS63 they no longer snap the window while a
  file has the focus.
- Dragging a box around items, and Page Up and Page Down.
- In Finder, Home and End may only scroll; here they select the first and the last item on both systems. Not checked
  against a Mac.
- Touch was not checked.
