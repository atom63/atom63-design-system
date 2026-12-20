---
'@atom63/mdx': patch
'@atom63/design': patch
'@atom63/ui-foundation': patch
---

PageTableOfContents draws from a recipe in `packages/design` (`mdx-page-toc`): the rail's title and links, the floating panel's trigger, body, list and progress line, the dropdown menu and every link's layout, depth and hover, focus and current states. A link carries its layout in `data-layout`. Rail sub-headings now render at the extra-small step on a 16px line as intended (the 13px rail size used to outrank it), and the menu trigger's icon takes the Button's own small icon size. Links ease with the fast duration and standard ease tokens, static under reduced motion.
