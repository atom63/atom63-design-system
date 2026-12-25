---
'@atom63/design': patch
'@atom63/styles': patch
'@atom63/ui-react': patch
'@atom63/mdx': patch
---

Components that kept a gap or a text size written as a literal now follow the density and type-scale
axes: Badge, Card, Command, Item, Alert, Empty, ButtonGroup text, ScrollableList, Carousel, the toast
button, inset menu items, and the MDX table of contents, frame eyebrow and media placeholder. Sizes at
the default settings are the same. Mermaid diagrams are set in the page's monospace face, as
intended, instead of the system font.
