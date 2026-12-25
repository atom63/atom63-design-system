---
'@atom63/styles': patch
---

Name the OS63 layer a window's title bar and window-scoped dialogs sit on: `--z-layer-window-chrome` (50) in `@atom63/styles/os/layers`, and `OS_Z_LAYERS.windowChrome` in JS. OS shells no longer read the foundation's `--z-layer-header` for it.
