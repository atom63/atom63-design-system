---
'@atom63/styles': minor
'@atom63/ui-react': patch
'@atom63/design': patch
'@atom63/ui-foundation': patch
'@atom63/mdx': patch
---

Aqua: greys, hairlines and shadows that hold in both modes.

- The muted surface, the subtle border and dark menus and dialogs carry the page's blue instead of a warm grey, and the light page is a shade lighter, so trays, filled cards and separators show against it.
- In dark mode the hairline of a card, alert, menu or gel button is light, and the bright arc along the top of an outline button or key cap is gone.
- An elevated Card casts a longer shadow than a resting one.
- A Frame panel draws a hairline inside its tray (`--a63-frame-panel-shadow`, which only Aqua sets).
- The elevation tokens follow a mode scope nested inside a theme whose shadows differ by mode.

Steps and the Mermaid diagram mix their greys without a pink cast on a blue surface.

Badge, Toggle and SegmentedControl labels no longer cut the tails of letters such as g and p, in every theme.
