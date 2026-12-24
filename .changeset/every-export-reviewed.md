---
'@atom63/design': patch
'@atom63/styles': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
'@atom63/mdx': patch
'@atom63/cli': patch
---

Faults found by drawing every exported part in every theme.

- AlertDialog: in Retro and Terminal the title bar sits above the media instead of over it.
- AppearancePanel: in a narrow panel the Theme and Radius options wrap to more rows, so their labels are not cut.
- ArtPlate and MediaTile lay out by their own width, and a tile's picture stays at the top.
- Field: a label beside its control wraps between words, never inside one.
- Frame: a panel with `surface="none"` no longer paints the theme's texture over its tray.
- Sidebar: a group action sits level with the group label, and the separator is inset at both ends.
- CodeBlock and KeyIdea: the content starts close under the header and on its left edge.
- Prose lists are indented 24px in every theme (they were 16px), so Terminal's wider numbers stay in the column.
- `@atom63/mdx/styles/a63.css` goes after `@atom63/ui-react/recipes.css`; the README now shows the order. The other
  way round, KeyIdea and other blocks lose their own type and fill.
