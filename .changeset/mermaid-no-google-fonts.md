---
'@atom63/mdx': patch
---

`MermaidDiagram` no longer asks Google Fonts for the page's font stack. The renderer added an `@import` for its `font` option, which can only fail for a CSS font stack and sent every reader's address to a third party; the diagram now inherits the page's fonts without a request.
