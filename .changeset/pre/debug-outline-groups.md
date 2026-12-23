---
'@atom63/styles': minor
---

`utils/debug` now sorts every element into four groups (interactive, text, media, layout) by its element, role and content instead of by class name, plus a warning for an image without `alt` and a field without a label. It sets only `outline`, so headers and footers keep their background and a focused control keeps its focus ring. The colours are `--debug-*` custom properties on `:root`, for a legend. The `.carousel-cursor-indicator` and `.peek-trigger-debug` overlays, which nothing used, are gone.
