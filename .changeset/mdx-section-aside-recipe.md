---
'@atom63/mdx': patch
'@atom63/design': patch
---

Section's widths and Aside's margin hang now come from the `mdx-layout` recipe (`.mdx-section[data-section-width]`, `.mdx-aside[data-aside-side]`); Section gains the `mdx-section` class. `check:single-source` now reads class maps (`*Styles`, `*Prose`) as well as `className` and `*Class` constants.
