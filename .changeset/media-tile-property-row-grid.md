---
'@atom63/ui-react': patch
---

MediaTile and PropertyRow give their single-column grids an explicit `minmax(0, 1fr)` template, so a long word or a wide image cannot widen them.
