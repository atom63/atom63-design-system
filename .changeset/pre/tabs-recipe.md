---
'@atom63/ui-react': patch
---

Tabs' stylesheet is now generated from its recipe in `packages/design` (ADR 0010). The hover fill of an attached tab now mixes the panel and muted surfaces in oklab instead of oklch. Chromium dropped the hue of that mix where both surfaces are near grey and painted it with hue 0, a faint red cast in the aqua theme and in terminal dark; it now keeps the surfaces' own hue. Nothing else draws differently.
