---
'@atom63/styles': minor
---

Add `@atom63/styles/themes/<theme>.json`: every public token resolved per theme, light and dark, with sRGB hex and oklch for colours, so native renderers can copy values without computing them in a browser (#763).

Each colour also carries its Display P3 value, and `srgbClipped` marks the colours whose hex lost chroma (#813).
