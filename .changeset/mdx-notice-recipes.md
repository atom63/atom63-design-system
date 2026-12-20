---
'@atom63/mdx': patch
'@atom63/design': minor
'@atom63/ui-foundation': minor
---

Callout and KeyIdea draw from the `mdx-callout` and `mdx-key-idea` recipes instead of Tailwind utilities and base.css rules; nothing renders differently. Their flow margins and the spacing of the paragraphs and lists inside them stay with the MDX prose utilities until the prose draws from a recipe.
