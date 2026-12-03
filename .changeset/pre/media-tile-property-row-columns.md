---
'@atom63/ui-react': patch
---

`MediaTile` and `PropertyRow` hold their single column to the container (`minmax(0, 1fr)`), so a long label or a wide control cannot widen them.
