---
'@atom63/styles': minor
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

Add four public, read-only elevation levels, `--a63-elevation-1` to `--a63-elevation-4` (resting, raised, floating, lifted), which alias the shadows the components use at each depth and follow the theme, also inside a nested `[data-a63-theme]`. The overlay material (`--a63-overlay-backdrop`, `--a63-overlay-highlight`, `--a63-overlay-border-width`) and `--a63-shadow-color` join them in a new public "elevation" group. Import `@atom63/styles/tokens/elevation` on its own if needed.
