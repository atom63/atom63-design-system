---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

AppView: add `resizable`. People drag the edge of the side panel or the aside, or focus it and press the arrow keys (Shift for larger steps, Home and End for the bounds); a double click returns the default width. `panelMinWidth`, `panelMaxWidth`, `asideMinWidth` and `asideMaxWidth` set the bounds in CSS pixels, `resizeStorageKey` remembers the widths, and `onResize` reports them. The contract gains the `app-view-resize-handle` slot.
