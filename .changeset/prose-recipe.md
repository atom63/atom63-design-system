---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
'@atom63/design': patch
---

Prose is now drawn from a recipe. The recipe holds the type steps of each size, the reading colours,
weights and leadings of each element, the link's underline and focus ring, the code chips and
blocks, the list markers, and the line colours and radii. Its size steps are the private
`--prose-*` properties: `--a63-prose-body-size`, `--a63-prose-h1-size` to `--a63-prose-h6-size`
and `--a63-prose-gap` became `--prose-body-size`, `--prose-h1-size` to `--prose-h6-size` and
`--prose-gap`, next to the existing `--prose-heading-gap`. The contract lists the link's `hover`
and `focus-visible` states. Every element rule still has no specificity, and no computed style
changes.
