---
'@atom63/ui-react': patch
---

Button: `shape="round"` and `variant="dashed"` pills now pad their ends optically. An icon at either end sits concentric with the rounded cap (pulled out from the padding: at `md`, 8px from the edge instead of 13px), and a label at either end gets back the area the curve cuts away, r × (1 − π/4) (at `md`, about 16.4px instead of 13px). Icon-only and tile sizes, the default shape and `link` are unchanged.
