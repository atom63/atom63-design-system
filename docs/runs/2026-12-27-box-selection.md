# Dragging a box around items, and the page keys (2026-12-27)

Follows [list selection](./2026-12-27-list-selection.md), whose two open items this closes. YZ made no new decision
here: it is the agent's recommended next step, under YZ's standing word to go on with those.

## Outcome

- **`SelectionBox`** (`@atom63/ui-react/desktop`) and the drag behind it in `useListSelection`: a drag from blank space
  selects what the box touches, Shift adds, Command or Ctrl flips, the edge of the view scrolls, Escape brings the
  selection back. Grey on macOS, the accent on Windows (`--a63-os-selection-box-color`).
- **Page Up, Page Down, Home and End** are a habit in `platforms.json` (`list.pageKeys`): on Windows they go to an item,
  on macOS they scroll and leave the selection. Home and End selected on both before.
- An arrow past the edge scrolls just enough to show the item. The focus alone centres it in Chromium.

## Gotchas

- `overflow` on `<body>` belongs to the window unless `<html>` has its own, yet its computed value still reads as if the
  body scrolled. A search for "what scrolls this" must skip it.
- The two axes can scroll in different elements: a wide table in a pane that scrolls down.
- `getBoundingClientRect` is in the window's pixels and `clientWidth`, `scrollTop` and CSS lengths in the element's own.
  Inside a `scale` or a `zoom` the two differ, so a measure has to be divided before it is drawn.
- A list that draws only the rows in view adds rows after the scroll event, so the box is measured again when a new row
  appears, and rows that left keep the place they had.
- `focus()` from a script can draw the focus ring after a mouse press; `focusVisible: false` tells the browser not to.

## Open

- The habits come from Apple's and Microsoft's guides and people's reports, linked in `platforms.json`. That Ctrl flips
  each item in a box on Windows was not in a source we could read. Nothing was checked on a real Mac or PC.
- Touch: a finger scrolls the list, and Windows' press, hold and drag is not there.
- OS63's Finder draws no box yet. It needs the next beta, then `SelectionBox` in atom63/os63.
