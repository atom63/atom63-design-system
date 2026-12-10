---
'@atom63/ui-react': patch
---

Badge's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It draws the same: no computed-style difference across every variant, size and state in every look.
