---
'@atom63/ui-react': patch
---

Switch's stylesheet is now generated from its recipe in `packages/design` (ADR 0010, Phase 4): `switch.css` is printed from `components/switch/recipe.json`, the web binding `switch.binding.json` and the native structure `switch.native.css`. Computed styles are unchanged at every size, on and off, in every state and in both directions. The thumb's internal custom properties are now `--switch-thumb-x` and `--switch-thumb-sx`; the documented overrides (`--switch-track`, `--switch-accent`, `--switch-border`, `--switch-focus-ring`, `--switch-thumb-bg`, `--switch-thumb-fg`) are unchanged.
