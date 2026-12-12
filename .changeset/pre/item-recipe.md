---
'@atom63/ui-react': patch
---

Item's stylesheet is now generated from its recipe in `packages/design` (ADR 0010): the row's chrome per variant, size, tone and state, its media, title, meta, description and bands, and the inset group's card, caption and note. The structure (layout, the inset group's joined rows and dividers, row heights, the stretched title link, the unread mark, side-surface and menu rows, forced colours) stays hand-written in `item.native.css`. Its computed styles are unchanged except where a row's title is a stretched link: its hover and focus now weigh the same as a row's own, so a selected row keeps its selected fill under the pointer, and a focused one draws the same ring as a focused row (the half-strength outline; the variant keeps its edge colour).
