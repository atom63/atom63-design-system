---
'@atom63/mdx': patch
'@atom63/design': patch
'@atom63/ui-foundation': patch
---

ExampleContainer and ExampleFrame draw from a recipe (`mdx-example`). The frame's larger padding now follows the example's own width (the lg container step) instead of the viewport, so an example in a narrow column keeps the compact padding; the embedded frame's dot grid reads the quiet fill strength token instead of a literal 40%.
