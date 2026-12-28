---
"@atom63/design": patch
"@atom63/styles": patch
"@atom63/ui-foundation": patch
"@atom63/ui-react": patch
"@atom63/eslint-plugin": patch
"@atom63/cli": patch
---

The command palette on macOS is one sheet of glass, as Spotlight is: a large field with no fill, and the results under a hairline on the same surface. A theme can set the palette's fill and corner, its field's size and its tray. The highlighted row shows again in the Modern theme and without a theme, where it had the tray's own grey. `AppMenu` takes a `title`, so a menu bar can start with a logo and the app's name in bold; the `label` stays its accessible name.

Two parts for panels that float over a desktop or a picture. `Card variant="glass"` is the theme's menu material, solid where the theme's menus are. `CommandSearchField` is the palette's field on its own, for a panel that is not a command list. A dialog title cut with an ellipsis no longer cuts the edge of its first letter.
