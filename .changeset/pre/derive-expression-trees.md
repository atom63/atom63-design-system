---
'@atom63/styles': patch
---

Token derivations in the DTCG sources (`$extensions["io.atom63.derive"]`) are now expression trees instead of CSS strings (ADR 0010, Phase 2), for example `{ "mix": { "space": "oklch", "stops": [...] } }`. The generated CSS and token manifest do not change, except for four widget shadows that now write `inset` first, which renders the same. A tool that read the derive strings from the published sources can print a tree with `print()` from `packages/design/lib/expression.mjs` in atom63-design-system.
