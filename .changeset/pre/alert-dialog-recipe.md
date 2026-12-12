---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
---

AlertDialog's stylesheet is now generated from its recipe in `packages/design` (ADR 0010); nothing draws differently. Its transparent mixes (the media chip's tint and hairline, the default footer's band) now mix in oklab instead of oklch, which keeps their hue in Chromium. AlertDialog's contract now lists `starting` and `ending` among its states: the popup and backdrop are transparent while they enter and leave.
