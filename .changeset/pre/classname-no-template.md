---
'@atom63/ui-react': patch
'@atom63/mdx': patch
---

Build class names with `cn()` or a joined array instead of template strings. `AppearanceMenu`'s `panelClassName` now merges through `cn()`, so it can override the panel's own fill and shadow classes.
