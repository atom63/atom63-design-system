---
'@atom63/ui-react': patch
---

Slider's and Skeleton's stylesheets are now generated from their recipes in `packages/design` (ADR 0010, Phase 4): `slider.css` and `skeleton.css` are printed from `components/<name>/recipe.json`, the web binding `<name>.binding.json` and the native structure `<name>.native.css`. Computed styles are unchanged for every tone, orientation, shape and state, and for the appearance panel's colour sliders.
