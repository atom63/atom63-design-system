---
'@atom63/mdx': patch
'@atom63/design': patch
'@atom63/ui-foundation': patch
---

Draw the narrow and docs article variants from the `mdx-prose` recipe's new `variant` axis (`article | narrow | docs`): `articleNarrowProse` is now the `mdx-narrow` class hook and `docMdxStyles.root` the `mdx-docs` hook. The narrow column now centres a hero, an unmarked `.not-mdx` block and a `data-mdx-width` column block on the text column (the opt-out reset had pinned them to the inline start); docs code blocks no longer draw a second bordered panel inside the CodeBlock frame; docs column blocks start where the docs prose starts.
