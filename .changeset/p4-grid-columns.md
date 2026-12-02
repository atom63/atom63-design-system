---
'@atom63/ui-react': patch
---

PropertyRow and MediaTile give their grids a column template (`minmax(0, 1fr)`), so a long label or value cannot widen them past their container.
