---
'@atom63/ui-react': patch
---

The appearance panel is calmer and shorter. Mode, theme, type scale, radius and font cards are more compact, and a chosen card shows one neutral edge instead of an accent border, fill and glow. Primary and surface are rows of larger swatches, each a native radio with a ring on the chosen one, and the section title reads out the chosen name. The swatches have readable names (`Blue`, `Orange`, … and `Gray`, `Mauve`, …) instead of `b1` and `n1`, which is also what a screen reader announces. Surface tint sits under the surface swatches. In `AppearanceMenu`, the footer is opaque, so page text no longer shows through behind Reset, and the close button is a muted ghost button. The panel now opens with a live preview drawn with the page's current tokens, so each change shows at once; pass `preview={false}` to leave it out.
