---
'@atom63/ui-foundation': minor
'@atom63/design': minor
'@atom63/styles': patch
---

`platformConventions` says how each system treats a window: which end its controls sit at, their order, shape and names, where the title sits, and whether the title bar has a menu. `@atom63/desktop`, not published yet, draws a `Window` from it.

The macOS window controls sit 24px apart, as the system's own do, instead of 32px. Retro and Terminal set the height of a window's title bar (`--a63-dialog-caption-height`).
