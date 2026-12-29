---
"@atom63/design": patch
"@atom63/styles": patch
"@atom63/ui-foundation": patch
"@atom63/ui-react": patch
"@atom63/mdx": patch
"@atom63/eslint-plugin": patch
"@atom63/cli": patch
---

Surfaces that play one role share one corner, and parts inside them follow it. In Modern, `AlertDialog`, the command palette and `Card variant="glass"` take Dialog's 14px corner instead of 18px. The palette's field, tray and rows, an outlined `Menubar`'s titles, a multiple `Combobox`'s chips and the MDX resource list's rows are concentric with the box around them. The media chip of `AlertDialog` and `FeedbackState`, Dialog's close button, a toast's action, an inform thumbnail, the MDX layer stack's badge, a resource list's favicon and `Kbd` follow the theme, so in Aqua and macOS none is rounder than its container. On the Windows taskbar, Task View takes the corner and the hover fill of the items beside it.
