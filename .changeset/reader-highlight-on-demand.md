---
'@atom63/mdx': patch
---

Code highlighting downloads only what a page shows. A `CodeBlock` given `children` highlighted at build time never loads
Shiki, and one that highlights at runtime loads the grammar of its language, plus those of its fences for Markdown,
instead of all twelve. `loadHighlighter('css', 'ts')` and `getLoadedHighlighter('css')` take the languages you need;
with none they mean every supported language, as before. A failed download is retried by the next block.
