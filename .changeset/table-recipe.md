---
'@atom63/ui-react': patch
'@atom63/design': patch
---

Table draws its row selection and hover fills, type sizes, head and cell padding, row dividers, the
plain variant, cell emphasis, footer and caption from a recipe. The custom properties
`--table-selected-background`, `--table-selected-foreground` and `--table-row-hover` keep their
names as the recipe's slots. Each part's rule keeps the weight of one class, so a caller's class
on a part (MDX's prose table) still overrides it. No computed style changes.
