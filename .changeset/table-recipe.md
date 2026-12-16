---
'@atom63/ui-react': patch
'@atom63/design': patch
'@atom63/eslint-plugin': patch
---

Table draws its row selection and hover fills, type sizes, head and cell padding, row dividers, the
plain variant, cell emphasis, footer and caption from a recipe. The custom properties
`--table-selected-background`, `--table-selected-foreground` and `--table-row-hover` keep their
names as the recipe's slots. Its parts are now drawn inside the Table scroller, so
`atom63/part-within-root` reports a `TableRow`, `TableHead` or `TableCell` used outside `Table`. No
computed style changes.
