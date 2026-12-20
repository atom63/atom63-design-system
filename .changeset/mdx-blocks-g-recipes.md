---
'@atom63/mdx': patch
'@atom63/design': patch
---

DocExample switches between its preview and its code with the system's `Tabs` (sm) instead of a hand-written tab list, so its look, keyboard and focus come from the Tabs recipe, and draws its title, header row and preview from a recipe (`mdx-doc-example`). TechnicalFrame, which CodeBlock and DocExample share, draws its header row from a recipe (`mdx-technical-frame`). The prose figure caption rules now skip a `not-prose` figure, so DocExample's title reads as the title it was meant to be (start-aligned, small, in the primary colour) instead of a centred caption.
