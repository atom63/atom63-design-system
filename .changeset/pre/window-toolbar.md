---
'@atom63/design': minor
'@atom63/styles': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

An app's tools can share the window's title bar. `WindowTitleBar variant="toolbar"` draws the taller bar with the title at the start, `leading` holds the tools before it, and each `ToolbarGroup` in it sits on a glass capsule in the `macos` theme. The new `WindowSidebar` runs the height of the window behind the title bar on macOS, with the controls over it, and sits under the title bar on Windows. `ToolbarButton` takes `pressed` for a tool that is on.
