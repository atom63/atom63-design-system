---
'@atom63/mdx': patch
'@atom63/design': patch
'@atom63/ui-foundation': patch
---

The MDX editor surfaces (`MdxSourceView`, `MdxSourceEditor`, `MdxLivePreview`) draw from a recipe (`mdx-editor`). The source is set in the system's mono face on the panel surface at the quiet fill strength. Its block padding and line height are the recipe's `--mdx-editor-pad` and `--mdx-editor-line` slots, so the active-range band stays on its lines at any density. The band marks those lines the way the system marks highlighted code lines: the accent's tone fill with a 2px accent bar at the inline start. The editor rings inside its edge in the field focus ring while it has keyboard focus; before, it showed no focus at all. Its highlighting now follows the colour scheme, as CodeBlock's does; it used to be dark-only, which washed the source out in light mode.
