---
'@atom63/design': patch
'@atom63/styles': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
'@atom63/mdx': patch
'@atom63/cli': patch
'@atom63/eslint-plugin': patch
---

Every surface draws one edge. A muted `Frame` tray takes no `border` ring, because its fill is already its edge
(`card` and `background` trays still do); in Aqua it takes the pane's fill under its drop shadow, through
`--a63-frame-muted-tray-background`. An inset `ItemGroup` draws its edge over the rows, so a selected row no longer
hides it, and the hairlines beside a selected row step aside. MDX keyboard keys and outputs lose the border on top of
their fill. The data table block's phone rows are an inset `ItemGroup`.
