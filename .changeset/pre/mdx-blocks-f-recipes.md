---
'@atom63/mdx': patch
'@atom63/design': patch
---

ColorSwatchItem, ComparisonPair and DemoStage draw from recipes in `packages/design` (`mdx-color-swatch`, `mdx-comparison-pair`, `mdx-demo-stage`). ColorSwatchItem and ComparisonPair render unchanged; the unlayered `.checker-bg` class and the `--transparency-grid-*` variables are gone (the swatch draws its own checkerboard). DemoStage's stage now clips its fill to the panel's padding box like every other Frame panel, its controls trigger takes the Toggle's own icon size, and its controls sheet's surface comes from the recipe instead of an inline style. Recipe expressions accept the `border-box` keyword.
