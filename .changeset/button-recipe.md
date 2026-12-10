---
'@atom63/ui-react': patch
---

Button's stylesheet is now generated from its recipe in `packages/design` (ADR 0010, Phase 3): `button.css` is printed from `components/button/recipe.json`, the web binding `button.binding.json` and the native structure `button.native.css`. Computed styles are unchanged for every variant, size, shape, tone and state.
