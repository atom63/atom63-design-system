---
'@atom63/design': patch
'@atom63/styles': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': minor
---

Lists with `useListSelection` select with a dragged box: the drag is on wherever the hook is used, so draw the new `SelectionBox` with the hook's `selectionBox`, last in the list, and give the list `relative`. Page Up and Page Down go to an item on Windows; on macOS they, Home and End scroll and leave the selection. An arrow past the edge scrolls just enough to show the item.
