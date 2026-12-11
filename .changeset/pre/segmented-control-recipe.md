---
'@atom63/ui-react': patch
---

SegmentedControl's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It looks the same in every size, variant, tone and state in every look, with one fix: under forced colours, a hovered selected segment now keeps the system selection text colour on its plate. Before, its text turned to the hover colour. The private custom properties `--segment-*` are now `--segmented-control-*`. The plate's measured `--segment-indicator-*` keep their names.
