---
'@atom63/design': minor
'@atom63/styles': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': minor
---

`WindowTitleBar` takes a `sidebarTool`: the button that opens and closes a `WindowSidebar`. Over a sidebar that runs behind the bar, as on macOS, it sits at the sidebar's end; with the sidebar closed, or under the bar as on Windows, it is the first of the tools. It stays one element, so it keeps the keyboard focus.

Under a toolbar the first section of a full-height sidebar starts right below the bar, and the macOS theme's sidebar is as grey as a Mac's. Its success and warning marks go a little deeper, so they keep 3:1 there.
