---
'@atom63/mdx': patch
'@atom63/design': patch
'@atom63/ui-foundation': patch
---

MdxPageSkeleton draws its line sizes, stacks and gaps from a recipe (`mdx-page-skeleton`) instead of Tailwind utilities; the page renders the same. LayerStack, MermaidDiagram and PageTableOfContents import their generated sheets into the components layer, so a caller's utilities still win over them.
