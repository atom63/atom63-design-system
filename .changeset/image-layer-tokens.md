---
'@atom63/styles': patch
'@atom63/cli': patch
---

The remaining image layers are DTCG tokens now, no longer hand-written CSS: the surface, overlay, menu, segment and choice gloss, the widget rim (`--a63-widget-rim-image`) and the surface and overlay textures are `gradient` tokens in every theme, and aqua's `--a63-overlay-highlight` is a `color` token. Aqua's stacked segment gloss and the weather and terminal texture images, which were typed as a dimension or a colour to carry their gradient, are `gradient` tokens too. The CSS they print is the same. The design source now evaluates shadows as well, so the golden cells hold every gloss, rim and shadow in every look.
