---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
---

Select's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It draws the same as before. Select's contract now lists `hover` among its states, as Input's does: the trigger's border strengthens under a pointer.
