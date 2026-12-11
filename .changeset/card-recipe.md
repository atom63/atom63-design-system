---
'@atom63/ui-react': patch
---

Card's stylesheet is now generated from its recipe in `packages/design` (ADR 0010): the surface per variant and padding, the lifted edge and shadow on hover and focus, the ghost wash, the header, label, media frame, scrim, content, title, description, tags, footer, cursor label and link wrapper. The structure (layout, the lift's translation and stacking, the wash's scale, overlay positions, line clamps, the padding a wide card steps up to, the media zoom and reduced motion) stays hand-written in `card.native.css`. Its private custom properties are renamed `--card-radius` and `--card-pad`; computed styles are unchanged.
