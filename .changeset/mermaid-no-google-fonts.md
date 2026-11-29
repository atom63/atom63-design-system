---
'@atom63/mdx': patch
---

`MermaidDiagram` loads no fonts from Google. The renderer added `@import` rules for its `font` option (the page's own font stack, so the request always failed) and for JetBrains Mono, which it used for class diagram members. Both requests sent every reader's address to a third party and broke under a strict CSP. The imports are dropped, and class members now use the page's monospace font, so class diagrams change from JetBrains Mono to the theme's mono face.
