---
'@atom63/ui-react': patch
---

Radio's and Toggle's stylesheets are now generated from their recipes in `packages/design` (ADR 0010, Phase 4): `radio.css` and `toggle.css` are printed from `components/<name>/recipe.json`, the web binding `<name>.binding.json` and the native structure `<name>.native.css`. Computed styles are unchanged for every size, tone and state, and for Toggle inside each ToggleGroup variant. Radio's dot size is now the internal custom property `--radio-dot-size`.
