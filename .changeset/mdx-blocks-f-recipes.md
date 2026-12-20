---
'@atom63/mdx': patch
'@atom63/design': patch
---

ColorSwatchItem and ComparisonPair draw from recipes in `packages/design` (`mdx-color-swatch`, `mdx-comparison-pair`). The rendered styles are unchanged; the unlayered `.checker-bg` class and the `--transparency-grid-*` variables are gone (the swatch draws its own checkerboard).
