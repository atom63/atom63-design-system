---
'@atom63/design': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': minor
---

`AppMenubar` and `WindowMenubar` answer the keyboard from anywhere in the front app. On Windows, Alt or F10 goes to the bar, Alt and a letter opens a menu, a letter runs a command in it, and the letters are underlined while Alt or the menus are in use; on macOS, Control+F2 goes to the bar. Letters are picked from the labels, or set with `accessKey` on a menu or command. `WindowMenubar` follows its window's `active`; pages with several `AppMenubar`s set the new `active` on the one in front. `AppMenubar` no longer takes `orientation`: it is always a row. `InformDialog` puts its primary action first on Windows and last on macOS, and starts the focus on it.
